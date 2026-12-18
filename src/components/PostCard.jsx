import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  CornerDownRight,
  EyeOff,
  Film,
  Globe,
  Heart,
  Link2,
  Maximize2,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Send,
  Share2,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import { formatCommentTime } from '../data/storage';
import MediaLightbox from './MediaLightbox';

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #2563eb, #4f46e5)',
  'linear-gradient(135deg, #059669, #0d9488)',
  'linear-gradient(135deg, #7c3aed, #6366f1)',
  'linear-gradient(135deg, #db2777, #e11d48)',
  'linear-gradient(135deg, #d97706, #ea580c)',
];

const SPARK_ANGLES = [0, 60, 120, 180, 240, 300];

function getInitials(fullName) {
  const parts = (fullName || 'U').trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function PostCard({
  post,
  currentUser,
  onChangeCurrentUser,
  onLike,
  onAddComment,
  onEditComment,
  onToggleCommentLike,
  onDeleteComment,
  onOpenShare,
  onToggleSave,
  onHidePost,
  onDelete,
}) {
  const [animState, setAnimState] = useState({ type: null, seq: 0 });
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(currentUser);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const menuRef = useRef(null);
  const commentInputRef = useRef(null);

  console.log('Render PostCard:', post.id);

  useEffect(() => {
    setNameDraft(currentUser);
  }, [currentUser]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    function handleOutsideClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [menuOpen]);

  function flashToast(msg) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2200);
  }

  function handleClickLike() {
    const nextType = post.liked ? 'unlike' : 'like';
    setAnimState((prev) => ({ type: nextType, seq: prev.seq + 1 }));
    onLike(post.id);
  }

  function handleToggleComments() {
    setShowComments((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => commentInputRef.current?.focus(), 50);
      }
      return next;
    });
  }

  function handleSubmitComment(e) {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    onAddComment(post.id, trimmed);
    setCommentText('');
    setShowComments(true);
    setTimeout(() => commentInputRef.current?.focus(), 20);
  }

  function handleReplyComment(authorName) {
    setShowComments(true);
    setCommentText((prev) => {
      const prefix = `@${authorName} `;
      return prev.startsWith(prefix) ? prev : `${prefix}${prev}`;
    });
    setTimeout(() => commentInputRef.current?.focus(), 30);
  }

  function handleStartEdit(cmt) {
    setEditingCommentId(cmt.id);
    setEditingText(cmt.text);
  }

  function handleSaveEdit(e, commentId) {
    e.preventDefault();
    const trimmed = editingText.trim();
    if (!trimmed) return;
    onEditComment(post.id, commentId, trimmed);
    setEditingCommentId(null);
    setEditingText('');
  }

  function handleSaveUserName(e) {
    e.preventDefault();
    const cleaned = nameDraft.trim() || 'Lê Hải Hoàng';
    onChangeCurrentUser(cleaned);
    setEditingName(false);
  }

  function handleCopyLink() {
    const shareUrl = `${window.location.origin}${window.location.pathname}#post-${post.id}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setMenuOpen(false);
    flashToast('Đã sao chép liên kết bài viết');
  }

  const avatarBg = AVATAR_GRADIENTS[(post.id - 1) % AVATAR_GRADIENTS.length];
  const comments = post.comments || [];
  const mediaList = (post.media || []).filter((item) => item && item.url);
  const visibleMedia = mediaList.slice(0, 4);
  const extraMediaCount = Math.max(0, mediaList.length - 4);
  const gridClass =
    mediaList.length === 1
      ? 'count-1'
      : mediaList.length === 2
        ? 'count-2'
        : mediaList.length === 3
          ? 'count-3'
          : 'count-4';

  return (
    <article id={`post-${post.id}`} className="post-card fb-post">
      {/* Facebook-style Post Header */}
      <div className="post-meta">
        <div className="post-author-wrap">
          <div
            className="post-avatar fb-avatar"
            style={{ background: avatarBg }}
            aria-hidden="true"
          >
            {getInitials(post.author)}
          </div>
          <div>
            <div className="fb-author-line">
              <strong className="post-author-name">{post.author}</strong>
              {post.feeling && (
                <span className="fb-feeling-text">
                  đang cảm thấy <strong>{post.feeling}</strong>
                </span>
              )}
              {post.topic && <span className="topic-badge">{post.topic}</span>}
              {post.saved && (
                <span className="saved-pill">
                  <Bookmark size={11} fill="currentColor" aria-hidden="true" />
                  Đã lưu
                </span>
              )}
            </div>
            <div className="fb-submeta">
              <span>{post.time}</span>
              <span aria-hidden="true">&middot;</span>
              <Globe size={12} aria-hidden="true" />
              <span>Công khai</span>
            </div>
          </div>
        </div>

        {/* 3-Dot More Menu */}
        <div className="post-menu-wrap" ref={menuRef}>
          <button
            type="button"
            className="btn-more"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label={`Tùy chọn cho bài viết của ${post.author}`}
          >
            <MoreHorizontal size={20} aria-hidden="true" />
          </button>

          {menuOpen && (
            <div className="post-dropdown" role="menu">
              <button
                type="button"
                role="menuitem"
                className="dropdown-item"
                onClick={() => {
                  onToggleSave(post.id);
                  setMenuOpen(false);
                  flashToast(post.saved ? 'Đã bỏ lưu bài viết' : 'Đã lưu bài viết');
                }}
              >
                <Bookmark size={16} aria-hidden="true" />
                <span>{post.saved ? 'Bỏ lưu bài viết' : 'Lưu bài viết'}</span>
              </button>

              <button
                type="button"
                role="menuitem"
                className="dropdown-item"
                onClick={handleCopyLink}
              >
                <Link2 size={16} aria-hidden="true" />
                <span>Sao chép liên kết</span>
              </button>

              <button
                type="button"
                role="menuitem"
                className="dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  onHidePost(post.id);
                }}
              >
                <EyeOff size={16} aria-hidden="true" />
                <span>Ẩn bài viết này</span>
              </button>

              <button
                type="button"
                role="menuitem"
                className="dropdown-item danger"
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(post.id);
                }}
              >
                <Trash2 size={16} aria-hidden="true" />
                <span>Xóa bài viết</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Post Body */}
      {post.content && <p className="post-content fb-content">{post.content}</p>}

      {/* Facebook-style Multi-Image & Multi-Video Collage Grid */}
      {mediaList.length > 0 && (
        <div className={`fb-media-grid ${gridClass}`}>
          {visibleMedia.map((item, idx) => {
            const showMoreOverlay = idx === 3 && extraMediaCount > 0;
            return (
              <div
                key={item.id || idx}
                className={`fb-media-tile ${
                  mediaList.length === 3 && idx === 0 ? 'span-full' : ''
                }`}
              >
                {item.type === 'video' ? (
                  <div className="fb-video-tile-wrap">
                    <video
                      src={item.url}
                      controls
                      playsInline
                      preload="metadata"
                      className="fb-media-item"
                    />
                    <button
                      type="button"
                      className="fb-media-expand-btn"
                      onClick={() => setLightboxIndex(idx)}
                      title="Phóng to video"
                      aria-label="Phóng to video"
                    >
                      <Maximize2 size={14} aria-hidden="true" />
                    </button>
                    <span className="fb-video-tag">
                      <Film size={11} aria-hidden="true" /> Video
                    </span>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="fb-media-img-btn"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`Xem ảnh ${idx + 1} của ${post.author}`}
                  >
                    <img
                      src={item.url}
                      alt={item.name || `Ảnh ${idx + 1}`}
                      loading="lazy"
                      className="fb-media-item"
                    />
                  </button>
                )}

                {showMoreOverlay && (
                  <button
                    type="button"
                    className="fb-media-more-overlay"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`Xem thêm ${extraMediaCount} ảnh và video`}
                  >
                    +{extraMediaCount}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Inline Toast Feedback */}
      {toastMsg && (
        <div className="post-toast" role="status">
          <Check size={14} aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Facebook-style Stats Bar */}
      <div className="fb-stats-row">
        <span className="like-counter" aria-live="polite">
          <span
            key={`heart-${animState.seq}`}
            className={
              animState.type === 'like'
                ? 'fb-reaction-circle anim-heart-pop'
                : animState.type === 'unlike'
                  ? 'fb-reaction-circle anim-heart-shrink'
                  : 'fb-reaction-circle'
            }
          >
            <Heart size={11} color="#ffffff" fill="#ffffff" aria-hidden="true" />
          </span>
          <span>{post.likes}</span>
        </span>

        <div className="fb-stats-right">
          <button
            type="button"
            className="fb-stat-link"
            onClick={handleToggleComments}
          >
            {comments.length} bình luận
          </button>
          <span aria-hidden="true">&middot;</span>
          <button
            type="button"
            className="fb-stat-link"
            onClick={() => onOpenShare(post.id)}
          >
            {post.shares || 0} lượt chia sẻ
          </button>
        </div>
      </div>

      {/* Facebook-style 3-Button Action Bar */}
      <div className="fb-action-bar">
        {/* 1. Like / Unlike with Full Burst & Recoil Animation */}
        <div className="like-btn-wrap fb-action-slot">
          {animState.seq > 0 && animState.type === 'like' && (
            <>
              <span
                key={`ring-${animState.seq}`}
                className="like-ripple-ring"
                aria-hidden="true"
              />
              <span
                key={`sparks-${animState.seq}`}
                className="like-sparks"
                aria-hidden="true"
              >
                {SPARK_ANGLES.map((deg) => (
                  <span
                    key={deg}
                    className="like-spark-dot"
                    style={{ '--deg': `${deg}deg` }}
                  />
                ))}
              </span>
              <span
                key={`delta-up-${animState.seq}`}
                className="like-delta like-delta-up"
                aria-hidden="true"
              >
                +1
              </span>
            </>
          )}

          {animState.seq > 0 && animState.type === 'unlike' && (
            <span
              key={`delta-down-${animState.seq}`}
              className="like-delta like-delta-down"
              aria-hidden="true"
            >
              -1
            </span>
          )}

          <button
            key={`btn-${animState.seq}`}
            type="button"
            className={`fb-action-btn ${post.liked ? 'liked' : ''} ${
              animState.type === 'like'
                ? 'anim-btn-like'
                : animState.type === 'unlike'
                  ? 'anim-btn-unlike'
                  : ''
            }`}
            onClick={handleClickLike}
            aria-pressed={Boolean(post.liked)}
            aria-label={
              post.liked
                ? `Bỏ thích bài viết số ${post.id} của ${post.author}`
                : `Thích bài viết số ${post.id} của ${post.author}`
            }
          >
            <ThumbsUp
              size={17}
              fill={post.liked ? 'currentColor' : 'none'}
              className={animState.type === 'like' ? 'anim-thumb-pop' : ''}
              aria-hidden="true"
            />
            <span>{post.liked ? 'Đã thích' : 'Thích'}</span>
          </button>
        </div>

        {/* 2. Comment Button */}
        <button
          type="button"
          className={`fb-action-btn ${showComments ? 'active-cmt' : ''}`}
          onClick={handleToggleComments}
          aria-expanded={showComments}
        >
          <MessageCircle size={17} aria-hidden="true" />
          <span>Bình luận</span>
        </button>

        {/* 3. Share Button -> Opens Focused Post Popup */}
        <button
          type="button"
          className="fb-action-btn"
          onClick={() => onOpenShare(post.id)}
        >
          <Share2 size={17} aria-hidden="true" />
          <span>Chia sẻ</span>
        </button>
      </div>

      {/* Facebook-style Persistent Comments Section */}
      {showComments && (
        <div className="fb-comments-section">
          {/* Active Commenter Identity Bar */}
          <div className="fb-commenter-bar">
            {editingName ? (
              <form className="fb-name-edit-form" onSubmit={handleSaveUserName}>
                <input
                  type="text"
                  className="fb-name-input"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  placeholder="Nhập tên hiển thị..."
                  maxLength={40}
                  autoFocus
                />
                <button type="submit" className="fb-comment-mini-btn liked">
                  Lưu tên
                </button>
                <button
                  type="button"
                  className="fb-comment-mini-btn"
                  onClick={() => {
                    setNameDraft(currentUser);
                    setEditingName(false);
                  }}
                >
                  Hủy
                </button>
              </form>
            ) : (
              <div className="fb-commenter-info">
                <span>
                  Bình luận với tên: <strong>{currentUser}</strong>
                </span>
                <button
                  type="button"
                  className="fb-comment-mini-btn"
                  onClick={() => setEditingName(true)}
                >
                  <Pencil size={11} aria-hidden="true" />
                  Đổi tên
                </button>
              </div>
            )}
            <span className="fb-saved-status">Tự động lưu</span>
          </div>

          {comments.length > 0 ? (
            <ul className="fb-comment-list">
              {comments.map((cmt) => {
                const isEditingThis = editingCommentId === cmt.id;
                return (
                  <li key={cmt.id} className="fb-comment-item">
                    <div
                      className={`fb-comment-avatar ${cmt.isSelf ? 'self' : ''}`}
                      aria-hidden="true"
                    >
                      {getInitials(cmt.author)}
                    </div>
                    <div className="fb-comment-body">
                      {isEditingThis ? (
                        <form
                          className="fb-edit-cmt-form"
                          onSubmit={(e) => handleSaveEdit(e, cmt.id)}
                        >
                          <input
                            type="text"
                            className="fb-comment-input"
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            autoFocus
                          />
                          <button
                            type="submit"
                            className="fb-comment-send"
                            disabled={!editingText.trim()}
                            aria-label="Lưu chỉnh sửa"
                          >
                            <Check size={14} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="fb-comment-cancel"
                            onClick={() => setEditingCommentId(null)}
                            aria-label="Hủy chỉnh sửa"
                          >
                            <X size={14} aria-hidden="true" />
                          </button>
                        </form>
                      ) : (
                        <div className="fb-comment-bubble">
                          <strong>
                            {cmt.author}
                            {cmt.edited && <span className="fb-edited-tag"> (đã sửa)</span>}
                          </strong>
                          <p>{cmt.text}</p>
                          {cmt.likes > 0 && (
                            <span className="fb-comment-like-badge">
                              <Heart size={10} fill="#ffffff" color="#ffffff" aria-hidden="true" />
                              <span>{cmt.likes}</span>
                            </span>
                          )}
                        </div>
                      )}

                      <div className="fb-comment-meta-actions">
                        <span className="fb-comment-time">{formatCommentTime(cmt)}</span>
                        <button
                          type="button"
                          className={`fb-comment-mini-btn ${cmt.liked ? 'liked' : ''}`}
                          onClick={() => onToggleCommentLike(post.id, cmt.id)}
                        >
                          {cmt.liked ? 'Đã thích' : 'Thích'}
                        </button>
                        <button
                          type="button"
                          className="fb-comment-mini-btn"
                          onClick={() => handleReplyComment(cmt.author)}
                        >
                          <CornerDownRight size={11} aria-hidden="true" />
                          Trả lời
                        </button>
                        {cmt.isSelf && !isEditingThis && (
                          <>
                            <button
                              type="button"
                              className="fb-comment-mini-btn"
                              onClick={() => handleStartEdit(cmt)}
                            >
                              <Pencil size={11} aria-hidden="true" />
                              Sửa
                            </button>
                            <button
                              type="button"
                              className="fb-comment-mini-btn danger"
                              onClick={() => onDeleteComment(post.id, cmt.id)}
                              aria-label="Xóa bình luận"
                            >
                              <Trash2 size={11} aria-hidden="true" />
                              Xóa
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="fb-comment-empty">
              Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
            </p>
          )}

          <form className="fb-comment-form" onSubmit={handleSubmitComment}>
            <div className="fb-comment-avatar self" aria-hidden="true">
              {getInitials(currentUser)}
            </div>
            <div className="fb-comment-input-wrap">
              <input
                ref={commentInputRef}
                type="text"
                className="fb-comment-input"
                placeholder={`Viết bình luận với tên ${currentUser}...`}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                aria-label={`Viết bình luận cho bài viết của ${post.author}`}
              />
              <button
                type="submit"
                className="fb-comment-send"
                disabled={!commentText.trim()}
                aria-label="Gửi bình luận"
              >
                <Send size={15} aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      )}

      {lightboxIndex !== null && (
        <MediaLightbox
          items={mediaList}
          activeIndex={lightboxIndex}
          onChangeIndex={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </article>
  );
}

export default PostCard;
