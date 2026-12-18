import { useState } from 'react';
import { Plus, Send, X } from 'lucide-react';
import {
  getAllReactions,
  QUICK_EXTRA_REACTIONS,
  resolveReactionEmoji,
} from '../data/reactions';

export function ReactionBadgeCircle({ reaction, size = 22 }) {
  const emoji = resolveReactionEmoji(reaction);
  return (
    <span
      className="fb-reaction-emoji-badge"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        fontSize: `${Math.round(size * 0.72)}px`,
        background: reaction.softBg || 'var(--color-surface-subtle)',
      }}
      title={reaction.label}
      aria-hidden="true"
    >
      {emoji}
    </span>
  );
}

function ReactionPicker({
  customReactions = [],
  activeReactionId,
  onSelectReaction,
  onCreateCustomReaction,
  onPinTray,
  onClose,
}) {
  const [showEmojiWall, setShowEmojiWall] = useState(false);
  const [typedEmoji, setTypedEmoji] = useState('');

  const allReactions = getAllReactions(customReactions);

  function handleOpenEmojiWall() {
    onPinTray?.();
    setShowEmojiWall(true);
  }

  function handleInstantEmojiClick(reactionObj) {
    onCreateCustomReaction(reactionObj);
    onSelectReaction(reactionObj);
    setShowEmojiWall(false);
    onClose();
  }

  function handleSubmitTypedEmoji(e) {
    e.preventDefault();
    const cleaned = typedEmoji.trim();
    if (!cleaned) return;
    const customObj = {
      id: `custom-${cleaned}`,
      emoji: cleaned.slice(0, 4),
      label: cleaned.slice(0, 12),
      color: '#2563eb',
      softBg: 'rgba(37, 99, 235, 0.14)',
      gradient: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
      isCustom: true,
    };
    handleInstantEmojiClick(customObj);
    setTypedEmoji('');
  }

  return (
    <div
      className="reaction-tray"
      role="toolbar"
      aria-label="Chọn cảm xúc"
      onClick={(e) => e.stopPropagation()}
    >
      {!showEmojiWall ? (
        <div className="reaction-tray-row">
          {allReactions.map((reaction) => {
            const isActive = activeReactionId === reaction.id;
            const emoji = resolveReactionEmoji(reaction);
            return (
              <button
                key={reaction.id}
                type="button"
                className={`reaction-option-btn ${isActive ? 'selected' : ''}`}
                style={{ '--rx-color': reaction.color }}
                onClick={() => {
                  onSelectReaction({ ...reaction, emoji });
                  onClose();
                }}
                aria-label={`Thả cảm xúc ${reaction.label}`}
                title={reaction.label}
              >
                <span className="reaction-emoji-ball" aria-hidden="true">
                  {emoji}
                </span>
                <span className="reaction-tooltip">{reaction.label}</span>
              </button>
            );
          })}

          {/* + More Real Emojis (1-Click Instant Drop) */}
          <button
            type="button"
            className="reaction-option-btn reaction-add-custom"
            onClick={handleOpenEmojiWall}
            aria-label="Chọn thêm icon cảm xúc"
            title="Chọn thêm icon khác"
          >
            <span className="reaction-option-circle custom-plus">
              <Plus size={18} aria-hidden="true" />
            </span>
            <span className="reaction-tooltip">Thêm icon</span>
          </button>
        </div>
      ) : (
        <div className="custom-reaction-form">
          <div className="custom-rx-header">
            <strong>Chọn icon để thả ngay</strong>
            <button
              type="button"
              className="custom-rx-close"
              onClick={() => setShowEmojiWall(false)}
              aria-label="Đóng bảng icon"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>

          <div className="custom-rx-emoji-grid">
            {QUICK_EXTRA_REACTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`custom-rx-emoji-btn ${activeReactionId === item.id ? 'active' : ''}`}
                onClick={() => handleInstantEmojiClick(item)}
                title={item.label}
                aria-label={`Thả ${item.emoji} ${item.label}`}
              >
                {item.emoji}
              </button>
            ))}
          </div>

          <form className="custom-rx-inputs-row" onSubmit={handleSubmitTypedEmoji}>
            <input
              type="text"
              className="custom-rx-input"
              placeholder="Hoặc dán emoji bất kỳ rồi Enter..."
              value={typedEmoji}
              onChange={(e) => setTypedEmoji(e.target.value)}
              maxLength={8}
            />
            <button
              type="submit"
              className="fb-comment-send"
              disabled={!typedEmoji.trim()}
              aria-label="Thả emoji vừa nhập"
              style={{ width: '32px', height: '32px', flexShrink: 0 }}
            >
              <Send size={13} aria-hidden="true" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default ReactionPicker;
