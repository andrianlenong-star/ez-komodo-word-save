import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyAndFormatApiError } from './apiError.js';

test('endpoint 404 without domain error shows affected feature and endpoint', () => {
  const result = classifyAndFormatApiError({
    status: 404,
    url: '/api/public/catalog',
    featureName: 'Katalog & Papan Skor Beranda',
  });
  assert.equal(result.category, 'endpoint_not_found');
  assert.match(result.message, /Katalog & Papan Skor Beranda/);
  assert.match(result.message, /\/api\/public\/catalog/);
  assert.match(result.message, /404/);
});

test('generic server 404 message from Express fallback is treated as endpoint_not_found', () => {
  const result = classifyAndFormatApiError({
    status: 404,
    url: '/api/unknown-route',
    featureName: 'Bank Soal',
    serverError: 'Endpoint API tidak ditemukan.',
  });
  assert.equal(result.category, 'endpoint_not_found');
  assert.match(result.message, /Bank Soal/);
});

test('domain-specific 404 preserves exact domain message', () => {
  const msg =
    'Data siswa tidak ditemukan. Silakan periksa kembali nama, kelas, dan asal sekolah atau lakukan pendaftaran terlebih dahulu.';
  const result = classifyAndFormatApiError({
    status: 404,
    url: '/api/auth/student-login',
    featureName: 'Login Siswa',
    serverError: msg,
  });
  assert.equal(result.category, 'not_found');
  assert.equal(result.message, msg);
});

test('network failure shows clear connection message', () => {
  const result = classifyAndFormatApiError({
    url: '/api/public/catalog',
    featureName: 'Katalog & Papan Skor Beranda',
    isNetworkError: true,
  });
  assert.equal(result.category, 'network');
  assert.match(result.message, /terhubung ke server/i);
  assert.match(result.message, /Katalog & Papan Skor Beranda/);
});

test('missing database table error shows database configuration message', () => {
  const result = classifyAndFormatApiError({
    status: 500,
    url: '/api/questions',
    featureName: 'Bank Soal',
    serverError: 'SQLITE_ERROR: no such table: questions',
  });
  assert.equal(result.category, 'database');
  assert.match(result.message, /Konfigurasi tabel atau skema database/i);
  assert.match(result.message, /Bank Soal/);
});

test('401 unauthenticated error gives login instruction', () => {
  const result = classifyAndFormatApiError({
    status: 401,
    url: '/api/student/dashboard',
    featureName: 'Dasbor Siswa',
    serverError: 'Autentikasi diperlukan.',
  });
  assert.equal(result.category, 'unauthenticated');
  assert.match(result.message, /login terlebih dahulu/i);
  assert.match(result.message, /Dasbor Siswa/);
});
