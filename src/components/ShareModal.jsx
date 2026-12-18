import { useEffect, useRef, useState } from 'react';
import { Check, Globe, Link2, Share2, X } from 'lucide-react';
import Avatar from './Avatar';
import { DEFAULT_REACTIONS, getPostReactionSummary } from '../data/reactions';
import { ReactionBadgeCircle } from './ReactionPicker';

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #2563eb, #4f46e5)',
  'linear-gradient(135deg, #059669, #0d9488)',
  'linear-gradient(135deg, #7c3aed, #6366f1)',
  'linear-gradient(135deg, #db2777, #e11d48)',
  'linear-gradient(135deg, #d97706, #ea580c)',
];

function ShareModal({
  post,
  currentUser,
  currentAvatar,
  customReactions = [],
  onClose,
  onConfirmShare,
}) {
  const [copied, setCopied] = useState(false);
  const [sharedDone, setSharedDone] = useState(false);
  const copyTimerRef = useRef(null);
  const shareTimerRef = useRef(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (shareTimerRef.current) clearTimeout(shareTimerRef.current);
    };
  }, [onClose]);

  if (!post) return null;

  const avatarBg = AVATAR_GRADIENTS[(post.id - 1) % AVATAR_GRADIENTS.length];
  const commentsCount = (post.comments || []).length;
  const { topReactions, total: totalReactions } = getPostReactionSummary(post, customReactions);

  function handleCopyLink() {
    const shareUrl = `${window.location.origin}${window.location.pathname}#post-${post.id}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    setCopied(true);
    copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
  }

  function handleShareNow() {
    onConfirmShare(post.id);
    setSharedDone(true);
    if (shareTimerRef.current) clearTimeout(shareTimerRef.current);
    shareTimerRef.current = setTimeout(() => {
      onClose();
    }, 650);
  }

  return (
    <div
      className="share-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Chia sẻ bài viết của ${post.author}`}
      onClick={onClose}
    >
      <div
        className="share-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="share-modal-header">
          <h3>Chia sẻ bài viết</h3>
          <button
            type="button"
            className="share-close-btn"
            onClick={onClose}
            aria-label="Đóng cửa sổ chia sẻ"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Focused preview of ONLY the shared post */}
        <article className="share-post-preview">
          <div className="post-meta" style={{ marginBottom: '10px' }}>
            <div className="post-author-wrap">
              <Avatar
                src={
                  post.author === currentUser && currentAvatar
                    ? currentAvatar
                    : post.authorAvatar || ''
                }
                name={post.author}
                size={42}
                gradient={avatarBg}
              />
              <div>
                <strong className="post-author-name">{post.author}</strong>
                <div className="fb-submeta">
                  <span>{post.time}</span>
                  <span aria-hidden="true">&middot;</span>
                  <Globe size={12} aria-hidden="true" />
                  <span>Công khai</span>
                </div>
              </div>
            </div>
          </div>

          {post.content && (
            <p className="post-content fb-content" style={{ margin: '10px 0 12px' }}>
              {post.content}
            </p>
          )}

          {Array.isArray(post.media) && post.media.length > 0 && (
            <div className="share-media-strip">
              {post.media.slice(0, 3).map((item, idx) =>
                item.type === 'video' ? (
                  <video
                    key={item.id || idx}
                    src={item.url}
                    muted
                    playsInline
                    className="share-media-thumb"
                  />
                ) : (
                  <img
                    key={item.id || idx}
                    src={item.url}
                    alt={item.name || 'Media'}
                    className="share-media-thumb"
                  />
                ),
              )}
              {post.media.length > 3 && (
                <div className="share-media-more">+{post.media.length - 3}</div>
              )}
            </div>
          )}

          <div className="fb-stats-row" style={{ paddingBottom: 0 }}>
            <span className="like-counter">
              <span className="fb-reaction-stack">
                {topReactions.length > 0 ? (
                  topReactions.map((rx) => (
                    <ReactionBadgeCircle key={rx.id} reaction={rx} size={22} />
                  ))
                ) : (
                  <ReactionBadgeCircle reaction={DEFAULT_REACTIONS[0]} size={22} />
                )}
              </span>
              <span>{totalReactions}</span>
            </span>
            <div className="fb-stats-right">
              <span>{commentsCount} bình luận</span>
              <span aria-hidden="true">&middot;</span>
              <span>{post.shares || 0} lượt chia sẻ</span>
            </div>
          </div>
        </article>

        {/* Share actions */}
        <div className="share-modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleCopyLink}
          >
            {copied ? (
              <>
                <Check size={16} color="var(--color-accent)" aria-hidden="true" />
                Đã sao chép link
              </>
            ) : (
              <>
                <Link2 size={16} aria-hidden="true" />
                Sao chép liên kết
              </>
            )}
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleShareNow}
            disabled={sharedDone}
          >
            {sharedDone ? (
              <>
                <Check size={16} aria-hidden="true" />
                Đã chia sẻ!
              </>
            ) : (
              <>
                <Share2 size={16} aria-hidden="true" />
                Chia sẻ ngay
              </>
            )}
          </button>
        </div>

        <p className="share-hint">Nhấn ra ngoài vùng bài viết hoặc phím Esc để quay lại bảng tin</p>
      </div>
    </div>
  );
}

export default ShareModal;

