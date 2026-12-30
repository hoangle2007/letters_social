import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  CornerDownRight,
  Eye,
  EyeOff,
  Film,
  Flag,
  Globe,
  Heart,
  Link2,
  MapPin,
  Maximize2,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Pin,
  Send,
  Share2,
  SmilePlus,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import { formatCommentTime } from '../data/storage';
import { MAX_CONTENT_LENGTH, sanitizeText } from '../data/sanitize';
import { formatLocation } from '../services/mapLocation';
import {
  DEFAULT_REACTIONS,
  getPostReactionSummary,
  resolveReactionEmoji,
} from '../data/reactions';
import MediaLightbox from './MediaLightbox';
import Avatar from './Avatar';
import ReactionPicker, { ReactionBadgeCircle } from './ReactionPicker';

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #2563eb, #4f46e5)',
  'linear-gradient(135deg, #059669, #0d9488)',
  'linear-gradient(135deg, #7c3aed, #6366f1)',
  'linear-gradient(135deg, #db2777, #e11d48)',
  'linear-gradient(135deg, #d97706, #ea580c)',
];

const SPARK_ANGLES = [0, 60, 120, 180, 240, 300];
const FLOAT_EMOJI_TRACKS = [
  { id: 'f1', dx: '-34px', dy: '-72px', rot: '-22deg', delay: '0ms', scale: 1.05 },
  { id: 'f2', dx: '-14px', dy: '-96px', rot: '14deg', delay: '45ms', scale: 1.22 },
  { id: 'f3', dx: '4px', dy: '-108px', rot: '-8deg', delay: '20ms', scale: 1.32 },
  { id: 'f4', dx: '22px', dy: '-88px', rot: '20deg', delay: '70ms', scale: 1.12 },
  { id: 'f5', dx: '38px', dy: '-66px', rot: '-16deg', delay: '95ms', scale: 0.95 },
];

function PostCard({
  post,
  currentUser,
  currentAvatar,
  customReactions = [],
  onChangeCurrentUser,
  onReact,
  onCreateCustomReaction,
  onEditPost,
  onAddComment,
  onEditComment,
  onToggleCommentLike,
  onDeleteComment,
  onTogglePinComment,
  onToggleHideComment,
  onOpenShare,
  onToggleSave,
  onHidePost,
  onDelete,
}) {
  const [animState, setAnimState] = useState({
    type: null,
    color: '#2563eb',
    emoji: '👍',
    seq: 0,
  });
  const [showReactionTray, setShowReactionTray] = useState(false);
  const [trayPinned, setTrayPinned] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [editingPost, setEditingPost] = useState(false);
  const [postDraft, setPostDraft] = useState(post.content || '');
  const [postEditError, setPostEditError] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(currentUser);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openCommentMenuId, setOpenCommentMenuId] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [, setTimeTick] = useState(0);
  const [contentExpanded, setContentExpanded] = useState(false);
  const isLongContent = (post.content || '').length > 120;

  const menuRef = useRef(null);
  const reactionWrapRef = useRef(null);
  const commentInputRef = useRef(null);
  const toastTimerRef = useRef(null);
  const trayHoverTimerRef = useRef(null);

  useEffect(() => {
    setNameDraft(currentUser);
  }, [currentUser]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (trayHoverTimerRef.current) clearTimeout(trayHoverTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!showReactionTray) return undefined;
    function handleOutsideTray(e) {
      if (reactionWrapRef.current && !reactionWrapRef.current.contains(e.target)) {
        setShowReactionTray(false);
        setTrayPinned(false);
      }
    }
    function handleEsc(e) {
      if (e.key === 'Escape') {
        setShowReactionTray(false);
        setTrayPinned(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideTray);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideTray);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [showReactionTray]);

  useEffect(() => {
    if (!showComments) return undefined;
    const interval = setInterval(() => {
      setTimeTick((t) => t + 1);
    }, 60000);
    return () => clearInterval(interval);
  }, [showComments]);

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

  useEffect(() => {
    if (!openCommentMenuId) return undefined;
    function handleCloseCmtMenu(e) {
      if (!e.target.closest?.('.fb-cmt-menu-wrap')) {
        setOpenCommentMenuId(null);
      }
    }
    function handleEsc(e) {
      if (e.key === 'Escape') setOpenCommentMenuId(null);
    }
    document.addEventListener('mousedown', handleCloseCmtMenu);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleCloseCmtMenu);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [openCommentMenuId]);

  function flashToast(msg) {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 2200);
  }

  function handleStartEditPost() {
    setPostDraft(post.content || '');
    setPostEditError('');
    setEditingPost(true);
    setMenuOpen(false);
  }

  function handleSavePostEdit(e) {
    e.preventDefault();
    const clean = sanitizeText(postDraft);
    const hasMedia = Array.isArray(post.media) && post.media.length > 0;
    if (!clean && !hasMedia) {
      setPostEditError('Nội dung bài viết không được để trống.');
      return;
    }
    if (clean && clean.length < 5) {
      setPostEditError('Nội dung bài viết cần tối thiểu 5 ký tự.');
      return;
    }
    if (clean.length > MAX_CONTENT_LENGTH) {
      setPostEditError(`Nội dung không được vượt quá ${MAX_CONTENT_LENGTH} ký tự.`);
      return;
    }
    onEditPost(post.id, clean);
    setEditingPost(false);
    setPostEditError('');
    flashToast('Đã cập nhật nội dung bài viết');
  }

  const reactionSummary = getPostReactionSummary(post, customReactions);
  const { activeReaction, topReactions, allEntries, total: totalReactions } = reactionSummary;

  function handleSelectReaction(reactionObj) {
    const isRemoving = activeReaction && activeReaction.id === reactionObj.id;
    const isSwitching = Boolean(activeReaction) && !isRemoving;
    setAnimState((prev) => ({
      type: isRemoving ? 'unlike' : isSwitching ? 'switch' : 'like',
      color: reactionObj.color || '#2563eb',
      emoji: resolveReactionEmoji(reactionObj),
      seq: prev.seq + 1,
    }));
    onReact(post.id, reactionObj);
  }

  function handleQuickLikeClick() {
    if (activeReaction) {
      handleSelectReaction(activeReaction);
    } else {
      handleSelectReaction(DEFAULT_REACTIONS[0]);
    }
  }

  function handleTrayMouseEnter() {
    if (trayHoverTimerRef.current) clearTimeout(trayHoverTimerRef.current);
    if (trayPinned) return;
    trayHoverTimerRef.current = setTimeout(() => {
      setShowReactionTray(true);
    }, 220);
  }

  function handleTrayMouseLeave() {
    if (trayHoverTimerRef.current) clearTimeout(trayHoverTimerRef.current);
    if (trayPinned) return;
    trayHoverTimerRef.current = setTimeout(() => {
      setShowReactionTray(false);
    }, 320);
  }

  function handleToggleTrayButton(e) {
    e.stopPropagation();
    if (trayHoverTimerRef.current) clearTimeout(trayHoverTimerRef.current);
    if (showReactionTray && trayPinned) {
      setShowReactionTray(false);
      setTrayPinned(false);
    } else {
      setShowReactionTray(true);
      setTrayPinned(true);
    }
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
    const cleaned = sanitizeText(commentText);
    if (!cleaned) return;
    onAddComment(post.id, cleaned);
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
    const cleaned = sanitizeText(editingText);
    if (!cleaned) return;
    onEditComment(post.id, commentId, cleaned);
    setEditingCommentId(null);
    setEditingText('');
  }

  function handleSaveUserName(e) {
    e.preventDefault();
    const cleaned = sanitizeText(nameDraft) || 'Lê Hải Hoàng';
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
  const postAvatarSrc =
    post.author === currentUser && currentAvatar
      ? currentAvatar
      : post.authorAvatar || '';
  const comments = [...(post.comments || [])].sort(
    (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)),
  );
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
    <article
      id={`post-${post.id}`}
      className={`post-card fb-post ${
        showReactionTray || menuOpen || openCommentMenuId ? 'post-card-elevated' : ''
      }`}
    >
      {/* Facebook-style Post Header */}
      <div className="post-meta">
        <div className="post-author-wrap">
          <Avatar
            src={postAvatarSrc}
            name={post.author}
            size={42}
            gradient={avatarBg}
          />
          <div>
            <div className="fb-author-line">
              <strong className="post-author-name">{post.author}</strong>
              {post.feeling && (
                <span className="fb-feeling-text">
                  đang cảm thấy <strong>{post.feeling}</strong>
                </span>
              )}
              {post.topic && <span className="topic-badge">{post.topic}</span>}
              {post.location &&
                (Number.isFinite(post.location?.lng) && Number.isFinite(post.location?.lat) ? (
                  <a
                    className="location-pill"
                    href={`https://www.openstreetmap.org/?mlat=${post.location.lat}&mlon=${post.location.lng}#map=16/${post.location.lat}/${post.location.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    title="Xem vị trí trên OpenStreetMap"
                  >
                    <MapPin size={11} aria-hidden="true" />
                    {formatLocation(post.location)}
                  </a>
                ) : (
                  <span className="location-pill">
                    <MapPin size={11} aria-hidden="true" />
                    {formatLocation(post.location)}
                  </span>
                ))}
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
              {post.edited && (
                <>
                  <span aria-hidden="true">&middot;</span>
                  <span>Đã chỉnh sửa</span>
                </>
              )}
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
                onClick={handleStartEditPost}
              >
                <Pencil size={16} aria-hidden="true" />
                <span>Chỉnh sửa bài viết</span>
              </button>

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

      {/* Post Body or Inline Edit Mode */}
      {editingPost ? (
        <form className="post-edit-box" onSubmit={handleSavePostEdit}>
          <textarea
            className="post-edit-textarea"
            value={postDraft}
            onChange={(e) => {
              setPostDraft(e.target.value);
              if (postEditError) setPostEditError('');
            }}
            rows="3"
            autoFocus
            aria-label="Chỉnh sửa nội dung bài viết"
          />
          {postEditError && (
            <small className="error-text" role="alert">
              {postEditError}
            </small>
          )}
          <div className="post-edit-footer">
            <span
              className={`char-counter ${postDraft.length > MAX_CONTENT_LENGTH ? 'over' : ''}`}
            >
              {postDraft.length}/{MAX_CONTENT_LENGTH}
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ minHeight: '36px', padding: '6px 12px', fontSize: '0.82rem' }}
                onClick={() => {
                  setEditingPost(false);
                  setPostEditError('');
                }}
              >
                Hủy
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ minHeight: '36px', padding: '6px 14px', fontSize: '0.82rem' }}
              >
                Lưu thay đổi
              </button>
            </div>
          </div>
        </form>
      ) : (
        post.content && (
          <>
            <p className="post-content fb-content">
              {isLongContent && !contentExpanded ? `${post.content.slice(0, 120)}...` : post.content}
            </p>
            {isLongContent && (
              <button
                type="button"
                className="fb-see-more-btn"
                onClick={() => setContentExpanded((v) => !v)}
              >
                {contentExpanded ? 'Thu gọn' : 'Xem thêm'}
              </button>
            )}
          </>
        )
      )}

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

      {/* Facebook-style Stats Bar with Multi-Reaction Stack */}
      <div className="fb-stats-row">
        <span
          className="like-counter"
          aria-live="polite"
          title={
            allEntries.length > 0
              ? allEntries.map((r) => `${r.label}: ${r.count}`).join(' • ')
              : 'Chưa có cảm xúc'
          }
        >
          <span
            key={`rx-stack-${animState.seq}`}
            className={`fb-reaction-stack ${
              animState.type === 'like' || animState.type === 'switch'
                ? 'anim-heart-pop'
                : animState.type === 'unlike'
                  ? 'anim-heart-shrink'
                  : ''
            }`}
          >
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
        {/* 1. Multi-Reaction Button + Hover/Click Floating Reaction Tray */}
        <div
          ref={reactionWrapRef}
          className="like-btn-wrap fb-action-slot reaction-slot"
          style={{ '--rx-active': animState.color }}
          onMouseEnter={handleTrayMouseEnter}
          onMouseLeave={handleTrayMouseLeave}
        >
          {showReactionTray && (
            <ReactionPicker
              customReactions={customReactions}
              activeReactionId={activeReaction?.id || null}
              onSelectReaction={handleSelectReaction}
              onCreateCustomReaction={onCreateCustomReaction}
              onPinTray={() => setTrayPinned(true)}
              onClose={() => {
                setShowReactionTray(false);
                setTrayPinned(false);
              }}
            />
          )}

          {animState.seq > 0 && (animState.type === 'like' || animState.type === 'switch') && (
            <>
              <span
                key={`ring-${animState.seq}`}
                className="like-ripple-ring"
                style={{ borderColor: animState.color }}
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
                    style={{ '--deg': `${deg}deg`, background: animState.color }}
                  />
                ))}
              </span>
              <span
                key={`fountain-${animState.seq}`}
                className="reaction-emoji-fountain"
                aria-hidden="true"
              >
                {FLOAT_EMOJI_TRACKS.map((tr) => (
                  <span
                    key={tr.id}
                    className="reaction-flying-emoji"
                    style={{
                      '--dx': tr.dx,
                      '--dy': tr.dy,
                      '--rot': tr.rot,
                      '--sc': tr.scale,
                      animationDelay: tr.delay,
                    }}
                  >
                    {animState.emoji}
                  </span>
                ))}
              </span>
              {animState.type === 'like' && (
                <span
                  key={`delta-up-${animState.seq}`}
                  className="like-delta like-delta-up"
                  style={{ color: animState.color }}
                  aria-hidden="true"
                >
                  +1
                </span>
              )}
            </>
          )}

          {animState.seq > 0 && animState.type === 'unlike' && (
            <>
              <span
                key={`drop-emoji-${animState.seq}`}
                className="reaction-drop-emoji"
                aria-hidden="true"
              >
                {animState.emoji}
              </span>
              <span
                key={`delta-down-${animState.seq}`}
                className="like-delta like-delta-down"
                aria-hidden="true"
              >
                -1
              </span>
            </>
          )}

          <div className="reaction-split-btn">
            <button
              key={`btn-${animState.seq}`}
              type="button"
              className={`fb-action-btn reaction-main-btn ${activeReaction ? 'has-reaction' : ''} ${
                animState.type === 'like' || animState.type === 'switch'
                  ? 'anim-btn-like'
                  : animState.type === 'unlike'
                    ? 'anim-btn-unlike'
                    : ''
              }`}
              style={
                activeReaction
                  ? { color: activeReaction.color, background: activeReaction.softBg }
                  : undefined
              }
              onClick={handleQuickLikeClick}
              aria-pressed={Boolean(activeReaction)}
              aria-label={
                activeReaction
                  ? `Bỏ cảm xúc ${activeReaction.label} trên bài viết của ${post.author}`
                  : `Thích bài viết của ${post.author}`
              }
            >
              <span
                className={
                  animState.type === 'like' || animState.type === 'switch'
                    ? 'anim-thumb-pop'
                    : ''
                }
                style={{ display: 'inline-flex', alignItems: 'center' }}
              >
                {activeReaction ? (
                  <span className="btn-real-emoji" aria-hidden="true">
                    {resolveReactionEmoji(activeReaction)}
                  </span>
                ) : (
                  <ThumbsUp size={17} aria-hidden="true" />
                )}
              </span>
              <span>{activeReaction ? activeReaction.label : 'Thích'}</span>
            </button>

            <button
              type="button"
              className={`reaction-tray-toggle ${showReactionTray ? 'open' : ''}`}
              onClick={handleToggleTrayButton}
              aria-expanded={showReactionTray}
              aria-label="Mở bảng chọn nhiều cảm xúc"
              title="Chọn cảm xúc khác hoặc cảm xúc tự chọn"
            >
              <SmilePlus size={16} aria-hidden="true" />
            </button>
          </div>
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
                const isCmtMenuOpen = openCommentMenuId === cmt.id;
                const cmtAvatarSrc =
                  cmt.isSelf || cmt.author === currentUser
                    ? currentAvatar
                    : cmt.authorAvatar || '';

                if (cmt.hidden) {
                  return (
                    <li key={cmt.id} className="fb-comment-hidden-bar">
                      <span>Đã ẩn bình luận của {cmt.author}</span>
                      <button
                        type="button"
                        className="fb-comment-mini-btn liked"
                        onClick={() => onToggleHideComment(post.id, cmt.id)}
                      >
                        <Eye size={12} aria-hidden="true" />
                        Hiện lại
                      </button>
                    </li>
                  );
                }

                return (
                  <li key={cmt.id} className="fb-comment-item">
                    <Avatar
                      src={cmtAvatarSrc}
                      name={cmt.author}
                      size={32}
                    />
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
                        <div className="fb-comment-bubble-row">
                          <div className="fb-comment-bubble">
                            <div className="fb-cmt-author-head">
                              <strong>
                                {cmt.author}
                                {cmt.edited && <span className="fb-edited-tag"> (đã sửa)</span>}
                              </strong>
                              {cmt.pinned && (
                                <span className="fb-pinned-tag">
                                  <Pin size={10} aria-hidden="true" />
                                  Đã ghim
                                </span>
                              )}
                            </div>
                            <p>{cmt.text}</p>
                            {cmt.likes > 0 && (
                              <span className="fb-comment-like-badge">
                                <Heart size={10} fill="#ffffff" color="#ffffff" aria-hidden="true" />
                                <span>{cmt.likes}</span>
                              </span>
                            )}
                          </div>

                          {/* Compact 3-Dot Comment Menu */}
                          <div className="fb-cmt-menu-wrap">
                            <button
                              type="button"
                              className={`fb-cmt-more-btn ${isCmtMenuOpen ? 'open' : ''}`}
                              onClick={() =>
                                setOpenCommentMenuId((prev) => (prev === cmt.id ? null : cmt.id))
                              }
                              aria-haspopup="menu"
                              aria-expanded={isCmtMenuOpen}
                              aria-label="Tùy chọn bình luận"
                              title="Tùy chọn bình luận"
                            >
                              <MoreHorizontal size={15} aria-hidden="true" />
                            </button>

                            {isCmtMenuOpen && (
                              <div className="fb-cmt-dropdown" role="menu">
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="dropdown-item cmt-dd-item"
                                  onClick={() => {
                                    onTogglePinComment(post.id, cmt.id);
                                    setOpenCommentMenuId(null);
                                    flashToast(
                                      cmt.pinned ? 'Đã bỏ ghim bình luận' : 'Đã ghim bình luận lên đầu',
                                    );
                                  }}
                                >
                                  <Pin size={14} aria-hidden="true" />
                                  <span>{cmt.pinned ? 'Bỏ ghim bình luận' : 'Ghim bình luận'}</span>
                                </button>

                                <button
                                  type="button"
                                  role="menuitem"
                                  className="dropdown-item cmt-dd-item"
                                  onClick={() => {
                                    navigator.clipboard?.writeText(cmt.text).catch(() => {});
                                    setOpenCommentMenuId(null);
                                    flashToast('Đã sao chép nội dung bình luận');
                                  }}
                                >
                                  <Copy size={14} aria-hidden="true" />
                                  <span>Sao chép nội dung</span>
                                </button>

                                {cmt.isSelf && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    className="dropdown-item cmt-dd-item"
                                    onClick={() => {
                                      setOpenCommentMenuId(null);
                                      handleStartEdit(cmt);
                                    }}
                                  >
                                    <Pencil size={14} aria-hidden="true" />
                                    <span>Chỉnh sửa bình luận</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  role="menuitem"
                                  className="dropdown-item cmt-dd-item"
                                  onClick={() => {
                                    setOpenCommentMenuId(null);
                                    onToggleHideComment(post.id, cmt.id);
                                  }}
                                >
                                  <EyeOff size={14} aria-hidden="true" />
                                  <span>Ẩn bình luận</span>
                                </button>

                                {!cmt.isSelf && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    className="dropdown-item cmt-dd-item danger"
                                    onClick={() => {
                                      setOpenCommentMenuId(null);
                                      flashToast('Đã ghi nhận báo cáo bình luận');
                                    }}
                                  >
                                    <Flag size={14} aria-hidden="true" />
                                    <span>Báo cáo bình luận</span>
                                  </button>
                                )}

                                {cmt.isSelf && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    className="dropdown-item cmt-dd-item danger"
                                    onClick={() => {
                                      setOpenCommentMenuId(null);
                                      onDeleteComment(post.id, cmt.id);
                                      flashToast('Đã xóa bình luận');
                                    }}
                                  >
                                    <Trash2 size={14} aria-hidden="true" />
                                    <span>Xóa bình luận</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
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
            <Avatar src={currentAvatar} name={currentUser} size={32} />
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
