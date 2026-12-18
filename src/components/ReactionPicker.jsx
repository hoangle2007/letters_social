import { useState } from 'react';
import {
  Award,
  Check,
  Coffee,
  Flame,
  Frown,
  Heart,
  Laugh,
  PartyPopper,
  Plus,
  Rocket,
  Sparkles,
  Star,
  ThumbsUp,
  X,
  Zap,
} from 'lucide-react';
import {
  CUSTOM_REACTION_COLORS,
  CUSTOM_REACTION_ICONS,
  getAllReactions,
} from '../data/reactions';
import { sanitizeText } from '../data/sanitize';

export function ReactionGlyph({ iconType, size = 15, color = 'currentColor', filled = false }) {
  const fillVal = filled ? color : 'none';
  switch (iconType) {
    case 'heart':
      return <Heart size={size} color={color} fill={fillVal} aria-hidden="true" />;
    case 'laugh':
      return <Laugh size={size} color={color} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles size={size} color={color} fill={fillVal} aria-hidden="true" />;
    case 'frown':
      return <Frown size={size} color={color} aria-hidden="true" />;
    case 'flame':
      return <Flame size={size} color={color} fill={fillVal} aria-hidden="true" />;
    case 'star':
      return <Star size={size} color={color} fill={fillVal} aria-hidden="true" />;
    case 'zap':
      return <Zap size={size} color={color} fill={fillVal} aria-hidden="true" />;
    case 'award':
      return <Award size={size} color={color} aria-hidden="true" />;
    case 'party':
      return <PartyPopper size={size} color={color} aria-hidden="true" />;
    case 'rocket':
      return <Rocket size={size} color={color} aria-hidden="true" />;
    case 'coffee':
      return <Coffee size={size} color={color} aria-hidden="true" />;
    case 'thumbsUp':
    default:
      return <ThumbsUp size={size} color={color} fill={fillVal} aria-hidden="true" />;
  }
}

export function ReactionBadgeCircle({ reaction, size = 22 }) {
  const iconSize = Math.max(10, Math.round(size * 0.54));
  return (
    <span
      className="fb-reaction-circle"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        background: reaction.gradient || reaction.color,
      }}
      title={reaction.label}
    >
      <ReactionGlyph iconType={reaction.iconType} size={iconSize} color="#ffffff" filled />
    </span>
  );
}

function ReactionPicker({
  customReactions = [],
  activeReactionId,
  onSelectReaction,
  onCreateCustomReaction,
  onClose,
}) {
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customLabel, setCustomLabel] = useState('');
  const [customIcon, setCustomIcon] = useState('star');
  const [customColorIdx, setCustomColorIdx] = useState(0);

  const allReactions = getAllReactions(customReactions);

  function handleSaveCustom(e) {
    e.preventDefault();
    const clean = sanitizeText(customLabel);
    if (!clean) return;
    const palette = CUSTOM_REACTION_COLORS[customColorIdx] || CUSTOM_REACTION_COLORS[0];
    const newReaction = {
      id: `custom-${Date.now().toString(36)}`,
      label: clean.slice(0, 18),
      color: palette.color,
      softBg: `${palette.color}22`,
      gradient: palette.gradient,
      iconType: customIcon,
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
            return (
              <button
                key={reaction.id}
                type="button"
                className={`reaction-option-btn ${isActive ? 'selected' : ''}`}
                style={{ '--rx-color': reaction.color }}
                onClick={() => {
                  onSelectReaction(reaction);
                  onClose();
                }}
                aria-label={`Thả cảm xúc ${reaction.label}`}
                title={reaction.label}
              >
                <span
                  className="reaction-option-circle"
                  style={{ background: reaction.gradient }}
                >
                  <ReactionGlyph
                    iconType={reaction.iconType}
                    size={18}
                    color="#ffffff"
                    filled
                  />
                </span>
                <span className="reaction-tooltip">{reaction.label}</span>
              </button>
            );
          })}

          {/* + Custom Reaction Trigger */}
          <button
            type="button"
            className="reaction-option-btn reaction-add-custom"
            onClick={() => setShowCustomForm(true)}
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
            <strong>Tạo cảm xúc tự chọn</strong>
            <button
              type="button"
              className="custom-rx-close"
              onClick={() => setShowCustomForm(false)}
              aria-label="Quay lại danh sách cảm xúc"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>

          <input
            type="text"
            className="custom-rx-input"
            placeholder="Tên cảm xúc (vd: Đỉnh chóp, 10 điểm...)"
            value={customLabel}
            onChange={(e) => setCustomLabel(e.target.value)}
            maxLength={18}
            autoFocus
          />

          <div className="custom-rx-picks">
            <div className="custom-rx-icons">
              {CUSTOM_REACTION_ICONS.map((ic) => (
                <button
                  key={ic.id}
                  type="button"
                  className={`custom-rx-chip ${customIcon === ic.id ? 'active' : ''}`}
                  onClick={() => setCustomIcon(ic.id)}
                  title={ic.label}
                  aria-label={ic.label}
                >
                  <ReactionGlyph iconType={ic.id} size={15} filled />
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
          </div>

          <button
            type="submit"
            className="btn btn-primary custom-rx-submit"
            disabled={!customLabel.trim()}
          >
            <Check size={14} aria-hidden="true" />
            Thả cảm xúc này
          </button>
        </form>
      )}
    </div>
  );
}

export default ReactionPicker;
