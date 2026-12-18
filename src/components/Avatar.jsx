const DEFAULT_GRADIENTS = [
  'linear-gradient(135deg, #2563eb, #4f46e5)',
  'linear-gradient(135deg, #059669, #0d9488)',
  'linear-gradient(135deg, #7c3aed, #6366f1)',
  'linear-gradient(135deg, #db2777, #e11d48)',
  'linear-gradient(135deg, #d97706, #ea580c)',
];

function getInitials(fullName) {
  const parts = (fullName || 'U').trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getHashIndex(name) {
  let sum = 0;
  const text = name || '';
  for (let i = 0; i < text.length; i += 1) {
    sum += text.charCodeAt(i);
  }
  return sum % DEFAULT_GRADIENTS.length;
}

function Avatar({ src = '', name = 'User', size = 40, gradient, className = '' }) {
  const bg = gradient || DEFAULT_GRADIENTS[getHashIndex(name)];
  const isImage = Boolean(src) && (src.startsWith('data:') || src.startsWith('http') || src.startsWith('blob:'));
  const resolvedBg = !isImage && src ? src : bg;

  return (
    <div
      className={`avatar-circle ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        fontSize: `${Math.max(11, Math.round(size * 0.36))}px`,
        background: isImage ? '#0f172a' : resolvedBg,
      }}
      aria-hidden="true"
    >
      {isImage ? (
        <img src={src} alt={name} className="avatar-img" />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}

export default Avatar;

