const listeners = new Set();

export function emitLifecycleEvent(type, message) {
  const now = new Date();
  const time = now.toTimeString().slice(0, 8);
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    message,
    time,
  };
  listeners.forEach((listener) => listener(entry));
}

export function subscribeLifecycle(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
