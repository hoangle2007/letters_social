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

export const REAL_CUSTOM_EMOJIS = [
  '🔥', '🎉', '🤩', '😎', '💯', '👏',
  '🙏', '🤯', '🥳', '🚀', '☕', '💎',
  '🫶', '👑', '⚡', '🌈', '🏆', '✨',
  '🥹', '🫡', '💀', '🤡', '🎵', '🍜',
];

export const CUSTOM_REACTION_COLORS = [
  { id: 'violet', color: '#7c3aed', gradient: 'linear-gradient(135deg, #a78bfa, #7c3aed)' },
  { id: 'emerald', color: '#059669', gradient: 'linear-gradient(135deg, #34d399, #059669)' },
  { id: 'pink', color: '#db2777', gradient: 'linear-gradient(135deg, #f472b6, #db2777)' },
  { id: 'cyan', color: '#0891b2', gradient: 'linear-gradient(135deg, #22d3ee, #0891b2)' },
  { id: 'amber', color: '#d97706', gradient: 'linear-gradient(135deg, #fbbf24, #d97706)' },
  { id: 'crimson', color: '#dc2626', gradient: 'linear-gradient(135deg, #f87171, #dc2626)' },
];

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
  return getAllReactions(customReactions).find((r) => r.id === reactionId) || null;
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
        color: '#7c3aed',
        softBg: 'rgba(124, 58, 237, 0.14)',
        gradient: 'linear-gradient(135deg, #a78bfa, #7c3aed)',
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
