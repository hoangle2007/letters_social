import { useEffect, useRef, useState } from 'react';
import {
  Film,
  Globe,
  ImagePlus,
  MapPin,
  PenSquare,
  Send,
  Smile,
  Tag,
  UploadCloud,
  Video,
  X,
} from 'lucide-react';
import { processSelectedMediaFiles, revokeMediaUrls } from '../data/mediaUtils';
import { MAX_CONTENT_LENGTH, sanitizeText, TOPICS } from '../data/sanitize';
import { formatLocation } from '../services/mapLocation';
import Avatar from './Avatar';
import MapView from './MapView';

const FEELINGS = [
  { id: '', label: 'Không chọn' },
  { id: '🤩 Hào hứng', label: '🤩 Hào hứng' },
  { id: '😄 Vui vẻ', label: '😄 Vui vẻ' },
  { id: '🔥 Cháy hết mình', label: '🔥 Cháy hết mình' },
  { id: '💻 Đang tập trung', label: '💻 Đang tập trung' },
  { id: '🥰 Tâm đắc', label: '🥰 Tâm đắc' },
  { id: '☕ Thư giãn', label: '☕ Thư giãn' },
  { id: '__custom__', label: '✨ Tự nhập cảm xúc...' },
];

function CreatePostForm({
  onAddPost,
  submitError = '',
  currentUser = 'Lê Hải Hoàng',
  currentAvatar = '',
  onOpenProfile,
  selectedLocation = null,
  onAttachLocation,
  onClearAttachedLocation,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [draftLocation, setDraftLocation] = useState(selectedLocation);
  const [author, setAuthor] = useState(currentUser);
  const [topic, setTopic] = useState('React');
  const [feeling, setFeeling] = useState('');
  const [customFeeling, setCustomFeeling] = useState('');
  const [content, setContent] = useState('');
  const [mediaItems, setMediaItems] = useState([]);
  const [isProcessingMedia, setIsProcessingMedia] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState({});
  const [mediaNotice, setMediaNotice] = useState('');
  const [strictDisable, setStrictDisable] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const allMediaInputRef = useRef(null);
  const textareaRef = useRef(null);
  const successTimerRef = useRef(null);

  useEffect(() => {
    setAuthor(currentUser);
  }, [currentUser]);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) clearTimeout(successTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        if (showLocationPicker) {
          setShowLocationPicker(false);
        } else {
          setIsOpen(false);
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, showLocationPicker]);

  function closeComposer() {
    setShowLocationPicker(false);
    setIsOpen(false);
  }

  function openLocationPicker() {
    setDraftLocation(selectedLocation);
    setShowLocationPicker(true);
  }

  function confirmDraftLocation() {
    if (!draftLocation) return;
    onAttachLocation?.(draftLocation);
    setShowLocationPicker(false);
  }

  function openComposer(mode = 'text') {
    setIsOpen(true);
    setSuccessMsg('');
    if (mode === 'location') {
      openLocationPicker();
      return;
    }
    setShowLocationPicker(false);
    setTimeout(() => {
      if (mode === 'image') {
        imageInputRef.current?.click();
      } else if (mode === 'video') {
        videoInputRef.current?.click();
      } else {
        textareaRef.current?.focus();
      }
    }, 60);
  }

  async function handleFilesAdded(fileList) {
    if (!fileList || fileList.length === 0) return;
    setIsProcessingMedia(true);
    setMediaNotice('');
    try {
      const { items, rejectedCount } = await processSelectedMediaFiles(fileList);
      if (items.length > 0) {
        setMediaItems((prev) => [...prev, ...items]);
        if (errors.content) {
          setErrors((prev) => ({ ...prev, content: '' }));
        }
      }
      if (rejectedCount > 0) {
        setMediaNotice(`Đã bỏ qua ${rejectedCount} tệp không phải ảnh hoặc video.`);
      }
    } finally {
      setIsProcessingMedia(false);
    }
  }

  function handleRemoveMedia(id) {
    setMediaItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) revokeMediaUrls([target]);
      return prev.filter((item) => item.id !== id);
    });
  }

  function handleClearAllMedia() {
    revokeMediaUrls(mediaItems);
    setMediaItems([]);
    setMediaNotice('');
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    handleFilesAdded(e.dataTransfer?.files);
  }

  function validateForm(cleanAuthor, cleanContent) {
    const nextErrors = {};

    if (!cleanAuthor) {
      nextErrors.author = 'Vui lòng nhập tên tác giả.';
    } else if (cleanAuthor.length < 2) {
      nextErrors.author = 'Tên tác giả phải có ít nhất 2 ký tự.';
    }

    // Nếu không có ảnh/video thì bắt buộc nhập nội dung (>= 5 ký tự)
    // Nếu có nội dung thì kiểm tra tối thiểu 5 và tối đa 250 ký tự
    if (!cleanContent && mediaItems.length === 0) {
      nextErrors.content = 'Nội dung bài viết không được để trống (hoặc hãy thêm ảnh/video).';
    } else if (cleanContent && cleanContent.length < 5) {
      nextErrors.content = 'Nội dung bài viết cần tối thiểu 5 ký tự.';
    } else if (cleanContent.length > MAX_CONTENT_LENGTH) {
      nextErrors.content = `Nội dung không được vượt quá ${MAX_CONTENT_LENGTH} ký tự.`;
    }

    return nextErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting) return;

    // Bước 1: Khử trùng dữ liệu trước khi kiểm tra
    const cleanAuthor = sanitizeText(author);
    const cleanContent = sanitizeText(content);

    // Bước 2: Xác thực dữ liệu sạch
    const validationErrors = validateForm(cleanAuthor, cleanContent);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const resolvedFeeling =
      feeling === '__custom__' ? sanitizeText(customFeeling) : feeling;
    const payload = {
      author: cleanAuthor,
      authorAvatar: currentAvatar,
      topic,
      feeling: resolvedFeeling,
      content: cleanContent,
      media: mediaItems,
      location: selectedLocation || null,
    };

    setIsSubmitting(true);
    setErrors({});
    try {
      await onAddPost(payload);
      setTopic('React');
      setFeeling('');
      setCustomFeeling('');
      setContent('');
      setMediaItems([]);
      setMediaNotice('');
      setShowLocationPicker(false);
      setIsOpen(false);
      setSuccessMsg('Đã đăng bài viết mới lên đầu bảng tin!');
      if (successTimerRef.current) clearTimeout(successTimerRef.current);
      successTimerRef.current = setTimeout(() => setSuccessMsg(''), 2800);
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        submit: submitError || error?.message || 'Gửi bài viết thất bại',
      }));
    } finally {
      setIsSubmitting(false);
    }
  }

  const isOverLimit = content.length > MAX_CONTENT_LENGTH;
  const isSubmitDisabled =
    isSubmitting ||
    isProcessingMedia ||
    (strictDisable &&
      (!author.trim() || (!content.trim() && mediaItems.length === 0) || isOverLimit));

  const imageCount = mediaItems.filter((m) => m.type === 'image').length;
  const videoCount = mediaItems.filter((m) => m.type === 'video').length;

  return (
    <>
      {/* 1. THANH ĐĂNG BÀI NHANH KIỂU FACEBOOK ("Hôm nay bạn đang nghĩ gì...") */}
      <section className="fb-composer-bar" aria-label="Tạo bài viết nhanh">
        <div className="fb-composer-top">
          <button
            type="button"
            className="avatar-click-btn"
            onClick={onOpenProfile}
            title="Đổi ảnh đại diện"
            aria-label="Đổi ảnh đại diện"
          >
            <Avatar src={currentAvatar} name={author || currentUser} size={42} />
          </button>

          <button
            type="button"
            className="fb-composer-trigger"
            onClick={() => openComposer('text')}
          >
            <span>
              {author || currentUser} ơi, hôm nay bạn đang nghĩ gì, có chuyện gì vui không?
            </span>
          </button>

          <button
            type="button"
            className="fb-composer-icon-post"
            onClick={() => openComposer('text')}
            title="Mở khung tạo bài viết"
            aria-label="Mở khung tạo bài viết mới"
          >
            <PenSquare size={18} aria-hidden="true" />
            <span className="fb-composer-post-label">Đăng bài</span>
          </button>
        </div>

        <div className="fb-composer-shortcuts">
          <button
            type="button"
            className="fb-shortcut-btn"
            onClick={() => openComposer('image')}
          >
            <ImagePlus size={18} color="#059669" aria-hidden="true" />
            <span>Ảnh / Nhiều ảnh</span>
          </button>

          <button
            type="button"
            className="fb-shortcut-btn"
            onClick={() => openComposer('video')}
          >
            <Video size={18} color="#e11d48" aria-hidden="true" />
            <span>Video / Nhiều video</span>
          </button>

          <button
            type="button"
            className="fb-shortcut-btn"
            onClick={() => openComposer('location')}
          >
            <MapPin size={18} color="#2563eb" aria-hidden="true" />
            <span>Vị trí</span>
          </button>

          <button
            type="button"
            className="fb-shortcut-btn"
            onClick={() => openComposer('text')}
          >
            <Smile size={18} color="#d97706" aria-hidden="true" />
            <span>Cảm xúc / Chủ đề</span>
          </button>
        </div>

        {successMsg && (
          <div className="form-success" style={{ marginTop: '10px' }} role="status">
            {successMsg}
          </div>
        )}
      </section>

      {/* Hidden File Inputs (Hỗ trợ chọn nhiều ảnh, nhiều video cùng lúc) */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => {
          handleFilesAdded(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => {
          handleFilesAdded(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={allMediaInputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => {
          handleFilesAdded(e.target.files);
          e.target.value = '';
        }}
      />

      {/* 2. FULL COMPOSER POPUP MODAL KIỂU FACEBOOK */}
      {isOpen && (
        <div
          className="share-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Tạo bài viết mới"
          onClick={closeComposer}
        >
          <div
            className="fb-composer-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="share-modal-header">
              <h3>Tạo bài viết</h3>
              <button
                type="button"
                className="share-close-btn"
                onClick={closeComposer}
                aria-label="Đóng khung tạo bài viết"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="post-form fb-modal-form" noValidate>
              {/* Author & Audience Row */}
              <div className="fb-modal-user-row">
                <Avatar src={currentAvatar} name={author || currentUser} size={42} />
                <div className="fb-modal-user-meta">
                  <div className="fb-modal-user-inputs">
                    <input
                      id="author"
                      type="text"
                      className={`fb-author-inline-input ${errors.author ? 'input-error' : ''}`}
                      placeholder="Nhập tên tác giả..."
                      value={author}
                      aria-label="Tên tác giả"
                      aria-invalid={Boolean(errors.author)}
                      onChange={(e) => {
                        setAuthor(e.target.value);
                        if (errors.author) setErrors((prev) => ({ ...prev, author: '' }));
                      }}
                    />
                  </div>
                  <div className="fb-submeta" style={{ marginTop: '4px' }}>
                    <Globe size={12} aria-hidden="true" />
                    <span>Công khai</span>
                    {(feeling === '__custom__' ? customFeeling.trim() : feeling) && (
                      <>
                        <span aria-hidden="true">&middot;</span>
                        <span>
                          đang cảm thấy{' '}
                          <strong>
                            {feeling === '__custom__' ? customFeeling.trim() : feeling}
                          </strong>
                        </span>
                      </>
                    )}
                    {selectedLocation && (
                      <>
                        <span aria-hidden="true">&middot;</span>
                        <span>
                          tại <strong>{formatLocation(selectedLocation)}</strong>
                        </span>
                      </>
                    )}
                  </div>
                  {errors.author && (
                    <small className="error-text" role="alert">
                      {errors.author}
                    </small>
                  )}
                </div>
              </div>

              {/* Topic & Feeling Selectors */}
              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="topic">
                    <Tag size={13} aria-hidden="true" /> Chủ đề
                  </label>
                  <select
                    id="topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  >
                    {TOPICS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="feeling">
                    <Smile size={13} aria-hidden="true" /> Cảm xúc
                  </label>
                  <select
                    id="feeling"
                    value={feeling}
                    onChange={(e) => setFeeling(e.target.value)}
                  >
                    {FEELINGS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                  {feeling === '__custom__' && (
                    <input
                      type="text"
                      placeholder="Nhập cảm xúc tự chọn (vd: cực kỳ phấn khích)..."
                      value={customFeeling}
                      onChange={(e) => setCustomFeeling(e.target.value)}
                      maxLength={32}
                      style={{ marginTop: '6px' }}
                    />
                  )}
                </div>
              </div>

              {errors.submit && (
                <div className="error-text submit-error" role="alert">
                  {errors.submit}
                </div>
              )}

              {/* Text Post Area */}
              <div className="form-group">
                <div className="label-row">
                  <label htmlFor="content">Nội dung bài viết</label>
                  <span className={`char-counter ${isOverLimit ? 'over' : ''}`}>
                    {content.length}/{MAX_CONTENT_LENGTH}
                  </span>
                </div>
                <textarea
                  ref={textareaRef}
                  id="content"
                  rows="4"
                  className={`fb-modal-textarea ${errors.content || isOverLimit ? 'input-error' : ''}`}
                  placeholder={`${author || 'Bạn'} ơi, hôm nay có chuyện gì muốn chia sẻ không?`}
                  value={content}
                  aria-invalid={Boolean(errors.content) || isOverLimit}
                  onChange={(e) => {
                    setContent(e.target.value);
                    if (errors.content) setErrors((prev) => ({ ...prev, content: '' }));
                  }}
                />
                {errors.content && (
                  <small className="error-text" role="alert">
                    {errors.content}
                  </small>
                )}
              </div>

              {/* Drag & Drop Multi-Image & Multi-Video Zone */}
              <div
                className={`fb-media-dropzone ${isDragging ? 'dragging' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                {mediaItems.length === 0 ? (
                  <button
                    type="button"
                    className="fb-dropzone-empty"
                    onClick={() => allMediaInputRef.current?.click()}
                  >
                    <UploadCloud size={26} color="var(--color-primary)" aria-hidden="true" />
                    <strong>Thêm ảnh hoặc video (chọn nhiều file cùng lúc)</strong>
                    <span>hoặc kéo thả hình ảnh / video vào đây</span>
                  </button>
                ) : (
                  <div className="fb-composer-media-wrap">
                    <div className="fb-composer-media-head">
                      <span>
                        Đã chọn:{' '}
                        <strong>
                          {imageCount > 0 ? `${imageCount} ảnh` : ''}
                          {imageCount > 0 && videoCount > 0 ? ' • ' : ''}
                          {videoCount > 0 ? `${videoCount} video` : ''}
                        </strong>
                      </span>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          className="fb-comment-mini-btn liked"
                          onClick={() => allMediaInputRef.current?.click()}
                        >
                          + Thêm ảnh/video
                        </button>
                        <button
                          type="button"
                          className="fb-comment-mini-btn danger"
                          onClick={handleClearAllMedia}
                        >
                          Xóa tất cả
                        </button>
                      </div>
                    </div>

                    <div className="fb-composer-preview-grid">
                      {mediaItems.map((item) => (
                        <div key={item.id} className="fb-preview-tile">
                          {item.type === 'video' ? (
                            <>
                              <video src={item.url} muted playsInline className="fb-preview-el" />
                              <span className="fb-video-tag">
                                <Film size={11} aria-hidden="true" /> Video
                              </span>
                            </>
                          ) : (
                            <img src={item.url} alt={item.name} className="fb-preview-el" />
                          )}
                          <button
                            type="button"
                            className="fb-preview-remove"
                            onClick={() => handleRemoveMedia(item.id)}
                            aria-label={`Xóa ${item.name}`}
                          >
                            <X size={13} aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {isProcessingMedia && (
                  <div className="fb-processing-note">Đang xử lý ảnh / video...</div>
                )}
                {mediaNotice && (
                  <small className="error-text" style={{ display: 'block', marginTop: '6px' }} role="alert">
                    {mediaNotice}
                  </small>
                )}
              </div>

              {/* Location attachment row (inline picker inside modal, no jump to main page) */}
              <div className="composer-location-row">
                <div className="composer-location-controls">
                  {selectedLocation ? (
                    <>
                      <span className="composer-location-chip">
                        <MapPin size={13} aria-hidden="true" />
                        {formatLocation(selectedLocation)}
                      </span>
                      <button
                        type="button"
                        className="composer-location-open"
                        onClick={openLocationPicker}
                      >
                        Đổi vị trí
                      </button>
                      <button
                        type="button"
                        className="composer-location-remove"
                        onClick={() => {
                          setShowLocationPicker(false);
                          onClearAttachedLocation?.();
                        }}
                      >
                        <X size={12} aria-hidden="true" />
                        Gỡ vị trí
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="composer-location-open"
                      onClick={() =>
                        showLocationPicker ? setShowLocationPicker(false) : openLocationPicker()
                      }
                      aria-expanded={showLocationPicker}
                    >
                      <MapPin size={14} aria-hidden="true" />
                      {showLocationPicker ? 'Ẩn bản đồ chọn vị trí' : 'Chọn vị trí trên bản đồ'}
                    </button>
                  )}
                </div>

                {showLocationPicker && (
                  <div className="composer-map-picker">
                    <div className="composer-map-picker-head">
                      <span>Chạm vào bản đồ hoặc tìm địa điểm</span>
                      <strong className="composer-location-coords">
                        {formatLocation(draftLocation)}
                      </strong>
                    </div>
                    <MapView
                      initialLocation={selectedLocation}
                      onLocationChange={setDraftLocation}
                      className="composer-map-container"
                    />
                    <div className="composer-map-picker-actions">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={confirmDraftLocation}
                        disabled={!draftLocation}
                      >
                        <MapPin size={14} aria-hidden="true" />
                        Xác nhận vị trí
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setShowLocationPicker(false)}
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Add to your post toolbar (FB style) */}
              <div className="fb-add-to-post">
                <span>Thêm vào bài viết của bạn</span>
                <div className="fb-add-icons">
                  <button
                    type="button"
                    className="fb-add-icon-btn"
                    onClick={() => imageInputRef.current?.click()}
                    title="Tải lên 1 hoặc nhiều ảnh"
                    aria-label="Tải lên ảnh"
                  >
                    <ImagePlus size={19} color="#059669" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="fb-add-icon-btn"
                    onClick={() => videoInputRef.current?.click()}
                    title="Tải lên 1 hoặc nhiều video"
                    aria-label="Tải lên video"
                  >
                    <Video size={19} color="#e11d48" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="fb-add-icon-btn"
                    onClick={() =>
                      showLocationPicker ? setShowLocationPicker(false) : openLocationPicker()
                    }
                    title="Đính kèm vị trí ngay trong khung đăng bài"
                    aria-label="Đính kèm vị trí"
                    aria-pressed={showLocationPicker}
                  >
                    <MapPin size={19} color="#2563eb" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="form-footer-row">
                <label className="strict-toggle">
                  <input
                    type="checkbox"
                    checked={strictDisable}
                    onChange={(e) => setStrictDisable(e.target.checked)}
                  />
                  <span>Khóa nút khi thiếu/vượt ký tự</span>
                </label>

                <button
                  type="submit"
                  className="btn btn-primary fb-submit-full"
                  disabled={isSubmitDisabled}
                >
                  <Send size={16} aria-hidden="true" />
                  {isSubmitting ? 'Đang gửi...' : isProcessingMedia ? 'Đang tải media...' : 'Đăng bài'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default CreatePostForm;
