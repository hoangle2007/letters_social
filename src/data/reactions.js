export const DEFAULT_REACTIONS = [
  {
    id: 'like',
    emoji: '👍',
    label: 'Thích',
    color: '#2563eb',
    softBg: 'rgba(37, 99, 235, 0.12)',
    gradient: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
  },
  {
    id: 'love',
    emoji: '❤️',
    label: 'Yêu thích',
    color: '#e11d48',
    softBg: 'rgba(225, 29, 72, 0.12)',
    gradient: 'linear-gradient(135deg, #fb7185, #e11d48)',
  },
  {
    id: 'care',
    emoji: '🥰',
    label: 'Thương thương',
    color: '#f59e0b',
    softBg: 'rgba(245, 158, 11, 0.14)',
    gradient: 'linear-gradient(135deg, #fde047, #f59e0b)',
  },
  {
    id: 'haha',
    emoji: '😂',
    label: 'Haha',
    color: '#d97706',
    softBg: 'rgba(245, 158, 11, 0.14)',
    gradient: 'linear-gradient(135deg, #fbbf24, #d97706)',
  },
  {
    id: 'wow',
    emoji: '😮',
    label: 'Wow',
    color: '#ca8a04',
    softBg: 'rgba(234, 179, 8, 0.15)',
    gradient: 'linear-gradient(135deg, #fde047, #ca8a04)',
  },
  {
    id: 'sad',
    emoji: '😢',
    label: 'Buồn',
    color: '#0284c7',
    softBg: 'rgba(2, 132, 199, 0.12)',
    gradient: 'linear-gradient(135deg, #38bdf8, #0284c7)',
  },
  {
    id: 'angry',
    emoji: '😡',
    label: 'Phẫn nộ',
    color: '#ea580c',
    softBg: 'rgba(234, 88, 12, 0.14)',
    gradient: 'linear-gradient(135deg, #fb923c, #dc2626)',
  },
];

export const QUICK_EXTRA_REACTIONS = [
  { id: 'rx-fire', emoji: '🔥', label: 'Cháy quá', color: '#ea580c' },
  { id: 'rx-party', emoji: '🎉', label: 'Ăn mừng', color: '#db2777' },
  { id: 'rx-starstruck', emoji: '🤩', label: 'Đỉnh chóp', color: '#d97706' },
  { id: 'rx-cool', emoji: '😎', label: 'Quá ngầu', color: '#2563eb' },
  { id: 'rx-100', emoji: '💯', label: '10 điểm', color: '#dc2626' },
  { id: 'rx-clap', emoji: '👏', label: 'Tuyệt vời', color: '#d97706' },
  { id: 'rx-pray', emoji: '🙏', label: 'Cảm ơn', color: '#4f46e5' },
  { id: 'rx-mindblown', emoji: '🤯', label: 'Choáng luôn', color: '#ea580c' },
  { id: 'rx-celebrate', emoji: '🥳', label: 'Quẩy lên', color: '#7c3aed' },
  { id: 'rx-rocket', emoji: '🚀', label: 'Bay cao', color: '#0284c7' },
  { id: 'rx-coffee', emoji: '☕', label: 'Chill nhé', color: '#92400e' },
  { id: 'rx-gem', emoji: '💎', label: 'Chất lượng', color: '#0891b2' },
  { id: 'rx-hearthands', emoji: '🫶', label: 'Yêu thương', color: '#e11d48' },
  { id: 'rx-crown', emoji: '👑', label: 'Đẳng cấp', color: '#ca8a04' },
  { id: 'rx-zap', emoji: '⚡', label: 'Siêu tốc', color: '#d97706' },
  { id: 'rx-rainbow', emoji: '🌈', label: 'Tích cực', color: '#059669' },
  { id: 'rx-trophy', emoji: '🏆', label: 'Vô địch', color: '#ca8a04' },
  { id: 'rx-sparkles', emoji: '✨', label: 'Lung linh', color: '#7c3aed' },
  { id: 'rx-pleading', emoji: '🥹', label: 'Cảm động', color: '#0284c7' },
  { id: 'rx-salute', emoji: '🫡', label: 'Nể phục', color: '#059669' },
  { id: 'rx-skull', emoji: '💀', label: 'Hết cứu', color: '#475569' },
  { id: 'rx-clown', emoji: '🤡', label: 'Hài hước', color: '#e11d48' },
  { id: 'rx-music', emoji: '🎵', label: 'Phiêu quá', color: '#6366f1' },
  { id: 'rx-noodle', emoji: '🍜', label: 'Ngon lành', color: '#ea580c' },
  { id: 'rx-heartfire', emoji: '❤️‍🔥', label: 'Rực cháy', color: '#dc2626' },
  { id: 'rx-handshake', emoji: '🤝', label: 'Đồng ý', color: '#2563eb' },
  { id: 'rx-brain', emoji: '🧠', label: 'Thông minh', color: '#db2777' },
  { id: 'rx-muscle', emoji: '💪', label: 'Cố lên', color: '#d97706' },
  { id: 'rx-star', emoji: '🌟', label: 'Xuất sắc', color: '#ca8a04' },
  { id: 'rx-ok', emoji: '👌', label: 'Chuẩn luôn', color: '#059669' },
].map((r) => ({
  ...r,
  softBg: `${r.color}20`,
  gradient: `linear-gradient(135deg, ${r.color}, ${r.color})`,
  isCustom: true,
}));

const LEGACY_ICON_TO_EMOJI = {
  thumbsUp: '👍',
  heart: '❤️',
  laugh: '😂',
  sparkles: '😮',
  frown: '😢',
  flame: '😡',
  star: '⭐',
  zap: '⚡',
  award: '🏆',
  party: '🎉',
  rocket: '🚀',
  coffee: '☕',
};

export function resolveReactionEmoji(reaction) {
  if (!reaction) return '👍';
  if (reaction.emoji) return reaction.emoji;
  if (reaction.iconType && LEGACY_ICON_TO_EMOJI[reaction.iconType]) {
    return LEGACY_ICON_TO_EMOJI[reaction.iconType];
  }
  return '✨';
}

export function getAllReactions(customReactions = []) {
  return [...DEFAULT_REACTIONS, ...customReactions];
}

export function findReactionById(reactionId, customReactions = []) {
  if (!reactionId) return null;
  return (
    getAllReactions(customReactions).find((r) => r.id === reactionId) ||
    QUICK_EXTRA_REACTIONS.find((r) => r.id === reactionId) ||
    null
  );
}

export function getPostReactionSummary(post, customReactions = []) {
  const userReactionId = post.userReaction || (post.liked ? 'like' : null);
  const countsMap =
    post.reactions && typeof post.reactions === 'object'
      ? { ...post.reactions }
      : post.likes > 0
        ? { like: post.likes }
        : {};

  const entries = Object.entries(countsMap)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);

  const total = entries.reduce((sum, [, count]) => sum + count, 0);

  const resolvedEntries = entries.map(([id, count]) => {
    const meta =
      findReactionById(id, customReactions) ||
      (post.customReactionMeta && post.customReactionMeta[id]) || {
        id,
        emoji: '✨',
        label: id,
        color: '#2563eb',
        softBg: 'rgba(37, 99, 235, 0.14)',
        gradient: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
      };
    return { ...meta, emoji: resolveReactionEmoji(meta), count };
  });

  const rawActive = userReactionId
    ? findReactionById(userReactionId, customReactions) ||
      (post.customReactionMeta && post.customReactionMeta[userReactionId]) ||
      DEFAULT_REACTIONS[0]
    : null;

  const activeReaction = rawActive
    ? { ...rawActive, emoji: resolveReactionEmoji(rawActive) }
    : null;

  return {
    total: total > 0 ? total : post.likes || 0,
    topReactions: resolvedEntries.slice(0, 3),
    allEntries: resolvedEntries,
    activeReaction,
    userReactionId,
  };
}
