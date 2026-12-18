import { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import {
  CUSTOM_REACTION_COLORS,
  getAllReactions,
  REAL_CUSTOM_EMOJIS,
  resolveReactionEmoji,
} from '../data/reactions';
import { sanitizeText } from '../data/sanitize';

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
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customEmoji, setCustomEmoji] = useState('🔥');
  const [customLabel, setCustomLabel] = useState('');
  const [customColorIdx, setCustomColorIdx] = useState(0);

  const allReactions = getAllReactions(customReactions);

  function handleOpenCustomForm() {
    onPinTray?.();
    setShowCustomForm(true);
  }

  function handleSaveCustom(e) {
    e.preventDefault();
    const clean = sanitizeText(customLabel);
    const chosenEmoji = (customEmoji || '🔥').trim();
    if (!clean || !chosenEmoji) return;

    const palette = CUSTOM_REACTION_COLORS[customColorIdx] || CUSTOM_REACTION_COLORS[0];
    const newReaction = {
      id: `custom-${Date.now().toString(36)}`,
      emoji: chosenEmoji,
      label: clean.slice(0, 18),
      color: palette.color,
      softBg: `${palette.color}22`,
      gradient: palette.gradient,
      isCustom: true,
    };
    onCreateCustomReaction(newReaction);
    onSelectReaction(newReaction);
    setCustomLabel('');
    setShowCustomForm(false);
    onClose();
  }

  return (
    <div
      className="reaction-tray"
      role="toolbar"
      aria-label="Chọn cảm xúc"
      onClick={(e) => e.stopPropagation()}
    >
      {!showCustomForm ? (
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

          {/* + Custom Real Emoji Reaction */}
          <button
            type="button"
            className="reaction-option-btn reaction-add-custom"
            onClick={handleOpenCustomForm}
            aria-label="Tạo cảm xúc tự chọn"
            title="Tạo cảm xúc tự chọn"
          >
            <span className="reaction-option-circle custom-plus">
              <Plus size={18} aria-hidden="true" />
            </span>
            <span className="reaction-tooltip">Tự chọn</span>
          </button>
        </div>
      ) : (
        <form className="custom-reaction-form" onSubmit={handleSaveCustom}>
          <div className="custom-rx-header">
            <strong>
              <span style={{ marginRight: '6px' }}>{customEmoji}</span>
              Tạo cảm xúc tự chọn
            </strong>
            <button
              type="button"
              className="custom-rx-close"
              onClick={() => setShowCustomForm(false)}
              aria-label="Quay lại danh sách cảm xúc"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>

          <div className="custom-rx-inputs-row">
            <input
              type="text"
              className="custom-rx-emoji-input"
              value={customEmoji}
              onChange={(e) => setCustomEmoji(e.target.value)}
              maxLength={4}
              aria-label="Icon cảm xúc"
              title="Nhập hoặc chọn icon bên dưới"
            />
            <input
              type="text"
              className="custom-rx-input"
              placeholder="Tên cảm xúc (vd: Đỉnh chóp, 10 điểm...)"
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              maxLength={18}
              autoFocus
            />
          </div>

          <div className="custom-rx-emoji-grid">
            {REAL_CUSTOM_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                className={`custom-rx-emoji-btn ${customEmoji === em ? 'active' : ''}`}
                onClick={() => setCustomEmoji(em)}
                aria-label={`Chọn icon ${em}`}
              >
                {em}
              </button>
            ))}
          </div>

          <div className="custom-rx-colors">
            {CUSTOM_REACTION_COLORS.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                className={`custom-rx-swatch ${customColorIdx === idx ? 'active' : ''}`}
                style={{ background: c.gradient }}
                onClick={() => setCustomColorIdx(idx)}
                aria-label={`Chọn màu ${c.id}`}
              >
                {customColorIdx === idx && <Check size={11} color="#ffffff" aria-hidden="true" />}
              </button>
            ))}
          </div>

          <button
            type="submit"
            className="btn btn-primary custom-rx-submit"
            disabled={!customLabel.trim() || !customEmoji.trim()}
          >
            <Check size={14} aria-hidden="true" />
            Thả {customEmoji} {customLabel.trim() || 'cảm xúc này'}
          </button>
        </form>
      )}
    </div>
  );
}

export default ReactionPicker;
