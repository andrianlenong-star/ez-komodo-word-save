import assert from 'node:assert/strict';
import http from 'node:http';
import test, { after, before } from 'node:test';
import vercelHandler from '../api/index.js';
import type { GameMode } from '../src/types/index.js';

let server: http.Server;
let baseUrl = '';

async function requestJson<T>(
  path: string,
  options: RequestInit & { token?: string } = {},
): Promise<{ status: number; data: T }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
  });
  const data = (await res.json()) as T;
  return { status: res.status, data };
}

before(async () => {
  server = http.createServer(vercelHandler);
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

test('Full 16-feature end-to-end verification against Vercel Express handler', async () => {
  const suffix = Date.now().toString().slice(-6);

  // 1. Homepage public catalog
  const catalog = await requestJson<{
    subjects: Array<{ id: string; name: string }>;
    games: Array<{ id: string; title: string; environment: string }>;
    leaderboard: Array<{ userId: string; displayName: string; totalPoints: number }>;
    stats: { totalQuestions: number; totalGames: number; totalStudents: number };
  }>('/api/public/catalog');
  assert.equal(catalog.status, 200);
  assert.ok(catalog.data.subjects.length >= 6);
  assert.ok(catalog.data.games.length >= 1);
  assert.ok(catalog.data.stats.totalQuestions > 0);

  // 2. Student registration (+ duplicate prevention)
  const studentName = `Alya Uji ${suffix}`;
  const studentSchool = `SDN Nusantara ${suffix}`;
  const regStudent = await requestJson<{ token: string; user: { id: string; fullName: string; role: string } }>(
    '/api/auth/student-register',
    {
      method: 'POST',
      body: JSON.stringify({
        fullName: studentName,
        gradeLevel: 4,
        schoolName: studentSchool,
      }),
    },
  );
  assert.equal(regStudent.status, 201);
  assert.equal(regStudent.data.user.role, 'student');

  const dupStudent = await requestJson<{ error: string }>('/api/auth/student-register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: `  ${studentName.toLowerCase()}  `,
      gradeLevel: 4,
      schoolName: `sdn   nusantara ${suffix}`,
    }),
  });
  assert.equal(dupStudent.status, 409);

  // 3. Student login (+ /api/auth/me + unknown student 404 message)
  const loginStudent = await requestJson<{ token: string; user: { id: string; fullName: string } }>(
    '/api/auth/student-login',
    {
      method: 'POST',
      body: JSON.stringify({
        fullName: studentName,
        gradeLevel: 4,
        schoolName: studentSchool,
      }),
    },
  );
  assert.equal(loginStudent.status, 200);
  const studentToken = loginStudent.data.token;
  assert.ok(studentToken);

  const meRes = await requestJson<{ user: { id: string } }>('/api/auth/me', { token: studentToken });
  assert.equal(meRes.status, 200);
  assert.equal(meRes.data.user.id, regStudent.data.user.id);

  const missingStudent = await requestJson<{ error: string }>('/api/auth/student-login', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Siswa Tidak Ada Sama Sekali',
      gradeLevel: 3,
      schoolName: 'SD Tidak Ada',
    }),
  });
  assert.equal(missingStudent.status, 404);
  assert.match(missingStudent.data.error, /Data siswa tidak ditemukan/);

  // 4. Teacher login
  const loginTeacher = await requestJson<{ token: string; user: { id: string; role: string } }>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email: 'guru@eduzone.id', password: 'GuruKomodo2026!' }),
    },
  );
  assert.equal(loginTeacher.status, 200);
  assert.equal(loginTeacher.data.user.role, 'teacher');
  const teacherToken = loginTeacher.data.token;

  // 5. Admin login + overview
  const loginAdmin = await requestJson<{ token: string; user: { id: string; role: string } }>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@eduzone.id', password: 'AdminKomodo2026!' }),
    },
  );
  assert.equal(loginAdmin.status, 200);
  assert.equal(loginAdmin.data.user.role, 'super_admin');
  const adminOverview = await requestJson<{ users: unknown[]; subjects: unknown[] }>('/api/admin/overview', {
    token: loginAdmin.data.token,
  });
  assert.equal(adminOverview.status, 200);
  assert.ok(adminOverview.data.users.length > 0);

  // 6. Student dashboard (before & after playing)
  const stuDashBefore = await requestJson<{ history: unknown[]; achievements: unknown[]; availableGames: unknown[] }>(
    '/api/student/dashboard',
    { token: studentToken },
  );
  assert.equal(stuDashBefore.status, 200);
  assert.ok(stuDashBefore.data.achievements.length >= 6);
  assert.ok(stuDashBefore.data.availableGames.length >= 1);

  // 7. Teacher dashboard endpoints
  const [classesRes, studentsRes, reportsRes, assignmentsRes] = await Promise.all([
    requestJson<{ classes: unknown[] }>('/api/classes', { token: teacherToken }),
    requestJson<{ students: unknown[] }>('/api/teacher/students', { token: teacherToken }),
    requestJson<{ overview: { totalQuestions: number } }>('/api/reports/teacher', { token: teacherToken }),
    requestJson<{ assignments: unknown[] }>('/api/assignments', { token: teacherToken }),
  ]);
  assert.equal(classesRes.status, 200);
  assert.equal(studentsRes.status, 200);
  assert.equal(reportsRes.status, 200);
  assert.equal(assignmentsRes.status, 200);

  // 8. Question bank
  const qBank = await requestJson<{ questions: Array<{ id: string; subjectId: string; hiddenAnswer: string }> }>(
    '/api/questions?gradeLevel=4',
    { token: teacherToken },
  );
  assert.equal(qBank.status, 200);
  assert.ok(qBank.data.questions.length > 0);

  // 9. Question creation, edit, and delete
  const createdQ = await requestJson<{ question: { id: string; hiddenAnswer: string } }>(
    '/api/questions',
    {
      method: 'POST',
      token: teacherToken,
      body: JSON.stringify({
        title: `Uji Soal ${suffix}`,
        hiddenAnswer: 'KOMODO',
        category: 'Fauna',
        subjectId: 'sub-ipas',
        gradeLevel: 4,
        difficulty: 'mudah',
        clue: 'Kadal purba raksasa dari Indonesia timur.',
        explanation: 'Komodo hidup di Taman Nasional Komodo, NTT.',
        gameMode: 'classic',
        status: 'published',
      }),
    },
  );
  assert.equal(createdQ.status, 201);
  const newQuestionId = createdQ.data.question.id;

  const updatedQ = await requestJson<{ ok: boolean }>(`/api/questions/${newQuestionId}`, {
    method: 'PATCH',
    token: teacherToken,
    body: JSON.stringify({ clue: 'Kadal purba raksasa asli NTT.' }),
  });
  assert.equal(updatedQ.status, 200);

  const deletedQ = await requestJson<{ ok: boolean }>(`/api/questions/${newQuestionId}`, {
    method: 'DELETE',
    token: teacherToken,
  });
  assert.equal(deletedQ.status, 200);

  // 10. Bulk question import
  const bulkQ = await requestJson<{ ok: boolean; inserted: number }>('/api/questions/bulk', {
    method: 'POST',
    token: teacherToken,
    body: JSON.stringify({
      subjectId: 'sub-ipas',
      questions: [
        {
          title: `Impor Uji ${suffix}`,
          hiddenAnswer: 'FLORES',
          clue: 'Pulau di NTT dekat habitat Komodo.',
          explanation: 'Flores terletak di Provinsi Nusa Tenggara Timur.',
          category: 'Geografi',
          gradeLevel: 5,
          difficulty: 'sedang',
        },
      ],
    }),
  });
  assert.equal(bulkQ.status, 201);
  assert.equal(bulkQ.data.inserted, 1);

  // 11. All 10 game modes
  const allModes: GameMode[] = [
    'classic',
    'phrase',
    'picture',
    'definition',
    'synonym',
    'antonym',
    'sentence',
    'english_vocab',
    'team_battle',
    'daily_challenge',
  ];
  for (const mode of allModes) {
    const modeRes = await requestJson<{ questions: Array<{ id: string }> }>(`/api/play/quick-mode/${mode}`);
    assert.equal(modeRes.status, 200, `Mode ${mode} should return 200`);
    assert.ok(modeRes.data.questions.length > 0, `Mode ${mode} should have questions`);
  }

  // 12. Live classroom session create & lookup (+ invalid PIN 404)
  const gameIdToUse = catalog.data.games[0].id;
  const liveCreate = await requestJson<{ state: { pin: string; gameId: string } }>('/api/live/create', {
    method: 'POST',
    token: teacherToken,
    body: JSON.stringify({ gameId: gameIdToUse }),
  });
  assert.equal(liveCreate.status, 201);
  assert.match(liveCreate.data.state.pin, /^\d{6}$/);

  const liveLookup = await requestJson<{ state: { pin: string } }>(`/api/live/${liveCreate.data.state.pin}`);
  assert.equal(liveLookup.status, 200);
  assert.equal(liveLookup.data.state.pin, liveCreate.data.state.pin);

  const liveMissing = await requestJson<{ error: string }>('/api/live/000000');
  assert.equal(liveMissing.status, 404);

  // 13. Score submission (authenticated student)
  const sampleQ = qBank.data.questions[0];
  const sampleLetters = Array.from(
    new Set(sampleQ.hiddenAnswer.toUpperCase().replace(/[^A-Z]/g, '').split('')),
  );
  const submitRes = await requestJson<{
    verifiedScore: number;
    accuracy: number;
    questionsCorrect: number;
    questionsTotal: number;
  }>('/api/play/submit-run', {
    method: 'POST',
    token: studentToken,
    body: JSON.stringify({
      gameId: gameIdToUse,
      subjectId: sampleQ.subjectId,
      outcomes: [
        {
          questionId: sampleQ.id,
          solved: true,
          correctLetters: sampleLetters,
          wrongLetters: [],
          timeRemaining: 45,
          hintsUsed: 0,
        },
      ],
    }),
  });
  assert.equal(submitRes.status, 200);
  assert.ok(submitRes.data.verifiedScore > 0);
  assert.equal(submitRes.data.questionsCorrect, 1);

  // 14. Leaderboard reflects verified score
  const catalogAfter = await requestJson<{
    leaderboard: Array<{ userId: string; totalPoints: number }>;
  }>('/api/public/catalog');
  assert.equal(catalogAfter.status, 200);
  const myLeaderboardEntry = catalogAfter.data.leaderboard.find(
    (entry) => entry.userId === regStudent.data.user.id,
  );
  assert.ok(myLeaderboardEntry, 'Newly scored student should appear on leaderboard');
  assert.ok(myLeaderboardEntry.totalPoints >= submitRes.data.verifiedScore);

  // 15. Game history appears on Student Dashboard
  const stuDashAfter = await requestJson<{
    history: Array<{ score: number; questions_correct: number }>;
  }>('/api/student/dashboard', { token: studentToken });
  assert.equal(stuDashAfter.status, 200);
  assert.ok(stuDashAfter.data.history.length >= 1);
  assert.equal(stuDashAfter.data.history[0].score, submitRes.data.verifiedScore);

  // 16. 3D game map/environment saving & persistence
  const created3dGame = await requestJson<{
    game: { id: string; environment: string; title: string };
  }>('/api/games', {
    method: 'POST',
    token: teacherToken,
    body: JSON.stringify({
      title: `Peta 3D Uji ${suffix}`,
      description: 'Pengujian penyimpanan lingkungan 3D',
      subjectId: 'sub-ipas',
      gradeLevel: 5,
      gameMode: 'classic',
      environment: 'space_exploration',
      difficulty: 'sedang',
      status: 'published',
      questionIds: [sampleQ.id],
    }),
  });
  assert.equal(created3dGame.status, 201);
  assert.equal(created3dGame.data.game.environment, 'space_exploration');

  const fetched3dGame = await requestJson<{ game: { environment: string } }>(
    `/api/play/games/${created3dGame.data.game.id}`,
  );
  assert.equal(fetched3dGame.status, 200);
  assert.equal(fetched3dGame.data.game.environment, 'space_exploration');

  const updated3dGame = await requestJson<{ ok: boolean }>(
    `/api/games/${created3dGame.data.game.id}`,
    {
      method: 'PATCH',
      token: teacherToken,
      body: JSON.stringify({ environment: 'underwater_world' }),
    },
  );
  assert.equal(updated3dGame.status, 200);

  const fetchedAfterUpdate = await requestJson<{ game: { environment: string } }>(
    `/api/play/games/${created3dGame.data.game.id}`,
  );
  assert.equal(fetchedAfterUpdate.status, 200);
  assert.equal(fetchedAfterUpdate.data.game.environment, 'underwater_world');

  // Clean up test game
  const delGame = await requestJson<{ ok: boolean }>(`/api/games/${created3dGame.data.game.id}`, {
    method: 'DELETE',
    token: teacherToken,
  });
  assert.equal(delGame.status, 200);
});
