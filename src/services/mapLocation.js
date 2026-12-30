export function normalizeLocation(center) {
  if (!Array.isArray(center) || center.length < 2) return null;
  const [lng, lat] = center.map(Number);
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return null;
  return { lng, lat };
}

export function formatLocation(location) {
  if (!location) return 'Chưa chọn vị trí';
  return `${Number(location.lng).toFixed(5)}, ${Number(location.lat).toFixed(5)}`;
}

export function hasMapboxToken(token) {
  return typeof token === 'string' && token.trim().length > 0;
}
