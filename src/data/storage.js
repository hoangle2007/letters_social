import { initialPosts } from './posts';

export const STORAGE_KEYS = {
  POSTS: 'letters_social_posts_v1',
  HIDDEN: 'letters_social_hidden_v1',
  AUTHOR: 'letters_social_author_v1',
  AVATAR: 'letters_social_avatar_v1',
  CUSTOM_REACTIONS: 'letters_social_custom_reactions_v1',
  THEME: 'letters_social_theme_v1',
};

export function loadStoredPosts() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.POSTS);
    if (!raw) return initialPosts;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return initialPosts;
  } catch {
    return initialPosts;
  }
}

export function saveStoredPosts(posts) {
  const persistable = posts.map((post) => ({
    ...post,
    media: (post.media || []).filter(
      (item) => item && item.persistent !== false && !String(item.url || '').startsWith('blob:'),
    ),
  }));

  try {
    window.localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(persistable));
  } catch {
    // Fallback if localStorage quota is exceeded by large media: preserve all text/comments/likes
    try {
      const litePosts = persistable.map((post) => ({ ...post, media: [] }));
      window.localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(litePosts));
    } catch {
      // Ignore storage errors in private mode
    }
  }
}

export function loadStoredHiddenIds() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.HIDDEN);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredHiddenIds(ids) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.HIDDEN, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function loadStoredAuthor() {
  try {
    const val = window.localStorage.getItem(STORAGE_KEYS.AUTHOR);
    return val && val.trim() ? val : 'Lê Hải Hoàng';
  } catch {
    return 'Lê Hải Hoàng';
  }
}

export function saveStoredAuthor(name) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.AUTHOR, name);
  } catch {
    // Ignore storage errors
  }
}

export function loadStoredAvatar() {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.AVATAR) || '';
  } catch {
    return '';
  }
}

export function saveStoredAvatar(avatarDataUrl) {
  try {
    if (!avatarDataUrl) {
      window.localStorage.removeItem(STORAGE_KEYS.AVATAR);
    } else {
      window.localStorage.setItem(STORAGE_KEYS.AVATAR, avatarDataUrl);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadStoredCustomReactions() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.CUSTOM_REACTIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredCustomReactions(reactions) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.CUSTOM_REACTIONS, JSON.stringify(reactions));
  } catch {
    // Ignore storage errors
  }
}

export function loadStoredTheme() {
  try {
    const val = window.localStorage.getItem(STORAGE_KEYS.THEME);
    return val === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveStoredTheme(theme) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch {
    // Ignore storage errors
  }
}

export function clearStoredSocialData() {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.POSTS);
    window.localStorage.removeItem(STORAGE_KEYS.HIDDEN);
  } catch {
    // Ignore storage errors
  }
}

export function formatCommentTime(comment) {
  if (!comment.createdAt) return comment.time || '';
  const diffSec = Math.max(0, Math.floor((Date.now() - comment.createdAt) / 1000));
  if (diffSec < 45) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} giờ trước`;
  const d = new Date(comment.createdAt);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  return `${hh}:${mm} • ${dd}/${mo}`;
}
