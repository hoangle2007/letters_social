import test from 'node:test';
import assert from 'node:assert/strict';
import { createApiLogEntry, finishApiLogEntry, formatApiLogTime } from '../src/services/apiLog.js';

test('createApiLogEntry creates a pending request with safe metadata', () => {
  const entry = createApiLogEntry({ method: 'GET', label: 'Tải bài viết', startedAt: 1700000000000 });
  assert.equal(entry.method, 'GET');
  assert.equal(entry.label, 'Tải bài viết');
  assert.equal(entry.status, 'pending');
  assert.equal(entry.startedAt, 1700000000000);
  assert.match(entry.id, /^api-log-/);
});

test('finishApiLogEntry closes a request with status and duration', () => {
  const pending = createApiLogEntry({ method: 'POST', label: 'Gửi bài viết', startedAt: 1000 });
  const finished = finishApiLogEntry(pending, { status: 'success', message: 'OK', finishedAt: 1450 });
  assert.equal(finished.status, 'success');
  assert.equal(finished.message, 'OK');
  assert.equal(finished.durationMs, 450);
  assert.equal(finished.finishedAt, 1450);
});

test('formatApiLogTime returns a readable Vietnamese timestamp', () => {
  assert.equal(formatApiLogTime(0), '07:00:00 01/01/1970');
});
