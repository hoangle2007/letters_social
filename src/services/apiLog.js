let nextLogId = 1;

export function createApiLogEntry({ method, label, startedAt = Date.now() }) {
  return {
    id: `api-log-${nextLogId++}`,
    method,
    label,
    status: 'pending',
    startedAt,
    finishedAt: null,
    durationMs: null,
    message: '',
  };
}

export function finishApiLogEntry(entry, { status, message = '', finishedAt = Date.now() }) {
  return {
    ...entry,
    status,
    message,
    finishedAt,
    durationMs: Math.max(0, finishedAt - entry.startedAt),
  };
}

export function formatApiLogTime(timestamp) {
  const vietnamTime = new Date(Number(timestamp) + 7 * 60 * 60 * 1000);
  return vietnamTime.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
