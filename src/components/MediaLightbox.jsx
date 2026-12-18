import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

function MediaLightbox({ items, activeIndex, onChangeIndex, onClose }) {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKey(e) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && items.length > 1) {
        onChangeIndex((activeIndex + 1) % items.length);
      }
      if (e.key === 'ArrowLeft' && items.length > 1) {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    }

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [activeIndex, items.length, onChangeIndex, onClose]);

  const current = items[activeIndex];
  if (!current) return null;

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Xem ảnh và video"
      onClick={onClose}
    >
      <div className="lightbox-stage" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox-topbar">
          <span className="lightbox-counter">
            {activeIndex + 1} / {items.length} &bull; {current.name || (current.type === 'video' ? 'Video' : 'Hình ảnh')}
          </span>
          <button
            type="button"
            className="lightbox-close-btn"
            onClick={onClose}
            aria-label="Đóng trình xem"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="lightbox-media-wrap">
          {items.length > 1 && (
            <button
              type="button"
              className="lightbox-nav prev"
              onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
              aria-label="Mục trước"
            >
              <ChevronLeft size={24} aria-hidden="true" />
            </button>
          )}

          {current.type === 'video' ? (
            <video
              key={current.id}
              src={current.url}
              controls
              autoPlay
              playsInline
              className="lightbox-media"
            />
          ) : (
            <img
              key={current.id}
              src={current.url}
              alt={current.name || 'Hình ảnh bài viết'}
              className="lightbox-media"
            />
          )}

          {items.length > 1 && (
            <button
              type="button"
              className="lightbox-nav next"
              onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
              aria-label="Mục tiếp theo"
            >
              <ChevronRight size={24} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default MediaLightbox;

