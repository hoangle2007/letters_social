import { Clock, Heart, ThumbsUp } from 'lucide-react';

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #2563eb, #4f46e5)',
  'linear-gradient(135deg, #059669, #0d9488)',
  'linear-gradient(135deg, #7c3aed, #6366f1)',
  'linear-gradient(135deg, #db2777, #e11d48)',
  'linear-gradient(135deg, #d97706, #ea580c)',
];

function getInitials(fullName) {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function PostCard({ post, onLike }) {
  console.log('Render PostCard:', post.id);

  const avatarBg = AVATAR_GRADIENTS[(post.id - 1) % AVATAR_GRADIENTS.length];

  return (
    <article className="post-card">
      <div className="post-meta">
        <div className="post-author-wrap">
          <div
            className="post-avatar"
            style={{ background: avatarBg }}
            aria-hidden="true"
          >
            {getInitials(post.author)}
          </div>
          <div>
            <strong className="post-author-name">{post.author}</strong>
            <span className="post-id-tag">Bài viết #{post.id}</span>
          </div>
        </div>

        <span className="post-time">
          <Clock size={13} aria-hidden="true" />
          {post.time}
        </span>
      </div>

      <p className="post-content">{post.content}</p>

      <div className="post-actions">
        <span className="like-counter" aria-live="polite">
          <Heart
            size={16}
            color="var(--color-heart)"
            fill={post.liked ? 'var(--color-heart)' : 'none'}
            aria-hidden="true"
          />
          <span>{post.likes} lượt thích</span>
        </span>

        <button
          type="button"
          className={`btn-like ${post.liked ? 'liked' : ''}`}
          onClick={() => onLike(post.id)}
          aria-pressed={Boolean(post.liked)}
          aria-label={
            post.liked
              ? `Bỏ thích bài viết số ${post.id} của ${post.author}`
              : `Thích bài viết số ${post.id} của ${post.author}`
          }
        >
          <ThumbsUp size={15} aria-hidden="true" />
          {post.liked ? 'Đã thích' : 'Thích'}
        </button>
      </div>
    </article>
  );
}

export default PostCard;
