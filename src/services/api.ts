import type {
  AchievementItem,
  AppSettings,
  AssignmentItem,
  AuditLogItem,
  ClassroomItem,
  DifficultyLevel,
  GameConfig,
  GameMode,
  LeaderboardEntry,
  LiveSessionState,
  QuestionItem,
  StudentDisambiguationCandidate,
  StudentProgressSummary,
  SubjectItem,
  UserProfile,
} from '../types/index';
import { buildApiClientError } from '../utils/apiError';
import type { QuestionOutcome } from '../utils/gameEngine';

// Session token held strictly in JS memory (never localStorage/sessionStorage)
let memoryToken: string | null = null;

export function setAuthToken(token: string | null) {
  memoryToken = token;
}

export function getAuthToken(): string | null {
  return memoryToken;
}

export type StudentLoginResponse =
  | { requiresDisambiguation?: false; token: string; user: UserProfile }
  | {
      requiresDisambiguation: true;
      error: string;
      candidates: StudentDisambiguationCandidate[];
    };

async function readJsonSafely(res: Response): Promise<Record<string, unknown>> {
  try {
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const parsed = await res.json();
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    }
    const text = await res.text();
    if (!text) return {};
    try {
      const parsed = JSON.parse(text);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  } catch {
    return {};
  }
}

async function apiFetch<T>(
  url: string,
  options: RequestInit = {},
  featureName = 'komunikasi API',
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (memoryToken) {
    headers.Authorization = `Bearer ${memoryToken}`;
  }

  let res: Response;
  try {
    res = await fetch(url, { ...options, headers });
  } catch {
    throw buildApiClientError({
      url,
      featureName,
      isNetworkError: true,
    });
  }

  const data = await readJsonSafely(res);
  if (!res.ok) {
    throw buildApiClientError({
      status: res.status,
      url,
      featureName,
      serverError: typeof data.error === 'string' ? data.error : undefined,
    });
  }
  return data as T;
}

export const api = {
  // Auth (Teacher & Admin)
  login: (email: string, password: string) =>
    apiFetch<{ token: string; user: UserProfile }>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
      'Login Guru & Admin',
    ),

  register: (payload: {
    email: string;
    password: string;
    fullName: string;
    displayName?: string;
    role: 'teacher' | 'student';
    gradeLevel?: number;
    classCode?: string;
  }) =>
    apiFetch<{ token: string; user: UserProfile }>(
      '/api/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Pendaftaran Akun Guru',
    ),

  // Auth (Student passwordless / email-less)
  studentRegister: (payload: {
    fullName: string;
    gradeLevel: number;
    schoolName: string;
  }) =>
    apiFetch<{ token: string; user: UserProfile }>(
      '/api/auth/student-register',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Pendaftaran Siswa',
    ),

  studentLogin: async (payload: {
    fullName: string;
    gradeLevel: number;
    schoolName: string;
    selectedStudentId?: string;
  }): Promise<StudentLoginResponse> => {
    const url = '/api/auth/student-login';
    const featureName = 'Login Siswa';
    let res: Response;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      throw buildApiClientError({
        url,
        featureName,
        isNetworkError: true,
      });
    }
    const data = await readJsonSafely(res);
    if (res.status === 409 && data?.requiresDisambiguation) {
      return {
        requiresDisambiguation: true,
        error: String(data.error || 'Pilih akun siswa kamu.'),
        candidates: Array.isArray(data.candidates)
          ? (data.candidates as StudentDisambiguationCandidate[])
          : [],
      };
    }
    if (!res.ok) {
      throw buildApiClientError({
        status: res.status,
        url,
        featureName,
        serverError: typeof data.error === 'string' ? data.error : undefined,
      });
    }
    return data as { token: string; user: UserProfile };
  },

  me: () => apiFetch<{ user: UserProfile }>('/api/auth/me', {}, 'Verifikasi Sesi Akun'),

  // Public Catalog
  getPublicCatalog: () =>
    apiFetch<{
      subjects: SubjectItem[];
      games: GameConfig[];
      leaderboard: LeaderboardEntry[];
      stats: { totalQuestions: number; totalGames: number; totalStudents: number };
    }>('/api/public/catalog', {}, 'Katalog & Papan Skor Beranda'),

  // Play
  getGameForPlay: (gameId: string) =>
    apiFetch<{ game: GameConfig; questions: QuestionItem[] }>(
      `/api/play/games/${gameId}`,
      {},
      'Muat Paket Permainan',
    ),

  getQuickModeQuestions: (mode: GameMode, subjectId?: string, grade?: number) => {
    const params = new URLSearchParams();
    if (subjectId) params.set('subjectId', subjectId);
    if (grade) params.set('grade', String(grade));
    const q = params.toString();
    return apiFetch<{ questions: QuestionItem[] }>(
      `/api/play/quick-mode/${mode}${q ? `?${q}` : ''}`,
      {},
      `Mode Permainan (${mode})`,
    );
  },

  submitRun: (payload: {
    gameId?: string;
    subjectId?: string;
    outcomes: QuestionOutcome[];
  }) =>
    apiFetch<{
      verifiedScore: number;
      accuracy: number;
      questionsCorrect: number;
      questionsTotal: number;
      newlyUnlocked: string[];
    }>(
      '/api/play/submit-run',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Penyimpanan Nilai Permainan',
    ),

  // Student
  getStudentDashboard: () =>
    apiFetch<{
      classes: Array<ClassroomItem & { teacher_name: string }>;
      assignments: Array<
        AssignmentItem & {
          game_title: string;
          game_description: string;
          environment: string;
          game_mode: GameMode;
          class_name: string;
          subject_name: string;
        }
      >;
      history: Array<{
        id: string;
        game_title: string;
        subject_name: string;
        score: number;
        accuracy: number;
        questions_correct: number;
        questions_total: number;
        completed_at: string;
      }>;
      subjectProgress: Array<{
        subject_id: string;
        subject_name: string;
        color_hex: string;
        games_played: number;
        total_points: number;
        avg_accuracy: number;
      }>;
      achievements: AchievementItem[];
      availableGames: GameConfig[];
    }>('/api/student/dashboard', {}, 'Dasbor Siswa'),

  joinClassByCode: (classCode: string) =>
    apiFetch<{ ok: boolean; className: string }>(
      '/api/student/join-class',
      {
        method: 'POST',
        body: JSON.stringify({ classCode }),
      },
      'Gabung Kode Kelas',
    ),

  // Teacher: Classes & Students
  getClasses: () =>
    apiFetch<{ classes: ClassroomItem[] }>('/api/classes', {}, 'Daftar Kelas Guru'),

  createClass: (payload: { name: string; gradeLevel: number; description?: string }) =>
    apiFetch<{ classroom: ClassroomItem }>(
      '/api/classes',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Pembuatan Kelas Baru',
    ),

  updateClass: (id: string, payload: { name: string; gradeLevel: number; description?: string }) =>
    apiFetch<{ ok: boolean }>(
      `/api/classes/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      'Pembaruan Data Kelas',
    ),

  deleteClass: (id: string) =>
    apiFetch<{ ok: boolean }>(
      `/api/classes/${id}`,
      { method: 'DELETE' },
      'Penghapusan Kelas',
    ),

  getTeacherStudents: () =>
    apiFetch<{ students: Array<StudentProgressSummary & { classId: string | null }> }>(
      '/api/teacher/students',
      {},
      'Data Siswa Guru',
    ),

  addStudentToClass: (
    classId: string,
    payload: {
      fullName: string;
      displayName?: string;
      email?: string;
      schoolName?: string;
      studentIdCode?: string;
    },
  ) =>
    apiFetch<{ ok: boolean; studentId: string }>(
      `/api/classes/${classId}/students`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Tambah Siswa ke Kelas',
    ),

  bulkImportStudents: (
    classId: string,
    rows: Array<{
      fullName: string;
      displayName?: string;
      email?: string;
      schoolName?: string;
      studentIdCode?: string;
    }>,
  ) =>
    apiFetch<{ ok: boolean; added: number }>(
      `/api/classes/${classId}/students/bulk`,
      {
        method: 'POST',
        body: JSON.stringify({ rows }),
      },
      'Impor Siswa CSV',
    ),

  removeStudentFromClass: (classId: string, studentId: string) =>
    apiFetch<{ ok: boolean }>(
      `/api/classes/${classId}/students/${studentId}`,
      { method: 'DELETE' },
      'Hapus Siswa dari Kelas',
    ),

  // Question Studio
  getQuestions: (filters?: {
    subjectId?: string;
    gradeLevel?: number;
    difficulty?: string;
    status?: string;
    search?: string;
  }) => {
    const params = new URLSearchParams();
    if (filters?.subjectId) params.set('subjectId', filters.subjectId);
    if (filters?.gradeLevel) params.set('gradeLevel', String(filters.gradeLevel));
    if (filters?.difficulty) params.set('difficulty', filters.difficulty);
    if (filters?.status) params.set('status', filters.status);
    if (filters?.search) params.set('search', filters.search);
    const qs = params.toString();
    return apiFetch<{ questions: QuestionItem[] }>(
      `/api/questions${qs ? `?${qs}` : ''}`,
      {},
      'Bank Soal',
    );
  },

  createQuestion: (payload: Partial<QuestionItem>) =>
    apiFetch<{ question: QuestionItem }>(
      '/api/questions',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Pembuatan Soal Baru',
    ),

  bulkCreateQuestions: (subjectId: string, questions: Array<Partial<QuestionItem>>) =>
    apiFetch<{ ok: boolean; inserted: number }>(
      '/api/questions/bulk',
      {
        method: 'POST',
        body: JSON.stringify({ subjectId, questions }),
      },
      'Impor Soal Massal',
    ),

  updateQuestion: (id: string, payload: Partial<QuestionItem>) =>
    apiFetch<{ ok: boolean }>(
      `/api/questions/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      'Pembaruan Soal',
    ),

  deleteQuestion: (id: string) =>
    apiFetch<{ ok: boolean }>(
      `/api/questions/${id}`,
      { method: 'DELETE' },
      'Penghapusan Soal',
    ),

  generateAiQuestions: (payload: {
    subjectId: string;
    gradeLevel: number;
    topic: string;
    count: number;
    difficulty: DifficultyLevel;
    learningObjective: string;
    language: 'id' | 'en';
  }) =>
    apiFetch<{
      drafts: Array<{
        title: string;
        hiddenAnswer: string;
        category: string;
        clue: string;
        explanation: string;
        learningObjective: string;
        gameMode: GameMode;
      }>;
    }>(
      '/api/ai/generate-questions',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Generator Soal AI',
    ),

  // Games & Assignments
  getTeacherGames: () =>
    apiFetch<{ games: GameConfig[] }>('/api/games', {}, 'Daftar Game Guru'),

  createGame: (payload: Partial<GameConfig>) =>
    apiFetch<{ game: GameConfig }>(
      '/api/games',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Simpan Game & Peta 3D Baru',
    ),

  updateGame: (id: string, payload: Partial<GameConfig>) =>
    apiFetch<{ ok: boolean }>(
      `/api/games/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      'Perbarui Game & Peta 3D',
    ),

  duplicateGame: (id: string) =>
    apiFetch<{ ok: boolean; id: string }>(
      `/api/games/${id}/duplicate`,
      {
        method: 'POST',
      },
      'Duplikasi Paket Game',
    ),

  deleteGame: (id: string) =>
    apiFetch<{ ok: boolean }>(
      `/api/games/${id}`,
      { method: 'DELETE' },
      'Penghapusan Game',
    ),

  getAssignments: () =>
    apiFetch<{
      assignments: Array<{
        id: string;
        game_id: string;
        game_title: string;
        class_id: string;
        class_name: string;
        due_date: string | null;
        max_attempts: number;
        status: string;
      }>;
    }>('/api/assignments', {}, 'Daftar Tugas Kelas'),

  createAssignment: (payload: {
    gameId: string;
    classId: string;
    dueDate?: string;
    maxAttempts?: number;
  }) =>
    apiFetch<{ ok: boolean; id: string }>(
      '/api/assignments',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Penugasan Game ke Kelas',
    ),

  // Live Classroom
  createLiveSession: (gameId: string) =>
    apiFetch<{ state: LiveSessionState }>(
      '/api/live/create',
      {
        method: 'POST',
        body: JSON.stringify({ gameId }),
      },
      'Buat Sesi Kelas Langsung',
    ),

  getLiveSession: (pin: string) =>
    apiFetch<{ state: LiveSessionState }>(
      `/api/live/${encodeURIComponent(pin)}`,
      {},
      'Cek PIN Kelas Langsung',
    ),

  // Teacher Reports
  getTeacherReports: () =>
    apiFetch<{
      overview: {
        totalStudents: number;
        totalClasses: number;
        totalGames: number;
        totalQuestions: number;
        activeSessions: number;
        averageScore: number;
        averageAccuracy: number;
      };
      classPerformance: Array<{
        id: string;
        name: string;
        grade_level: number;
        student_count: number;
        avg_score: number;
        avg_accuracy: number;
      }>;
      questionAccuracy: Array<{
        id: string;
        title: string;
        hidden_answer: string;
        subject_name: string;
        attempts: number;
        solved_count: number;
        accuracy_pct: number;
      }>;
      missedLetters: Array<{ letter: string; count: number }>;
    }>('/api/reports/teacher', {}, 'Laporan & Analitik Guru'),

  // Super Admin
  getAdminOverview: () =>
    apiFetch<{
      users: Array<UserProfile & { isActive: boolean }>;
      subjects: SubjectItem[];
      settings: AppSettings;
      auditLogs: AuditLogItem[];
    }>('/api/admin/overview', {}, 'Dasbor Super Admin'),

  adminCreateUser: (payload: {
    email: string;
    password: string;
    fullName: string;
    displayName?: string;
    role: string;
    gradeLevel?: number;
  }) =>
    apiFetch<{ ok: boolean }>(
      '/api/admin/users',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Tambah Akun Admin/Guru',
    ),

  adminUpdateUser: (id: string, payload: { role: string; isActive: boolean }) =>
    apiFetch<{ ok: boolean }>(
      `/api/admin/users/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      'Ubah Status Akun',
    ),

  adminCreateSubject: (payload: {
    code: string;
    name: string;
    description: string;
    colorHex: string;
  }) =>
    apiFetch<{ ok: boolean }>(
      '/api/admin/subjects',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      'Tambah Mata Pelajaran',
    ),

  adminUpdateSettings: (payload: AppSettings) =>
    apiFetch<{ ok: boolean }>(
      '/api/admin/settings',
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      'Simpan Pengaturan Sistem',
    ),
};
