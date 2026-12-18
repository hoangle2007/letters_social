import { useEffect, useRef, useState } from 'react';
import { Camera, Check, Trash2, Upload, User, X } from 'lucide-react';
import Avatar from './Avatar';
import { compressAvatarToDataUrl } from '../data/mediaUtils';

const PRESET_AVATARS = [
  { id: 'blue', label: 'Xanh Royal', value: 'linear-gradient(135deg, #2563eb, #4f46e5)' },
  { id: 'emerald', label: 'Ngọc Lục Bảo', value: 'linear-gradient(135deg, #059669, #0d9488)' },
  { id: 'rose', label: 'Hồng Ruby', value: 'linear-gradient(135deg, #e11d48, #f43f5e)' },
  { id: 'violet', label: 'Tím Indigo', value: 'linear-gradient(135deg, #7c3aed, #a855f7)' },
  { id: 'amber', label: 'Vàng Hổ Phách', value: 'linear-gradient(135deg, #d97706, #f59e0b)' },
  { id: 'slate', label: 'Đen Thanh Lịch', value: 'linear-gradient(135deg, #0f172a, #334155)' },
];

function ProfileAvatarModal({
  currentUser,
  currentAvatar,
  onSaveProfile,
  onClose,
}) {
  const [nameDraft, setNameDraft] = useState(currentUser);
  const [avatarDraft, setAvatarDraft] = useState(currentAvatar);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    setUploading(true);
    try {
      const dataUrl = await compressAvatarToDataUrl(file, 256, 0.85);
      setAvatarDraft(dataUrl);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const cleanedName = nameDraft.trim() || 'Lê Hải Hoàng';
    onSaveProfile({ name: cleanedName, avatar: avatarDraft });
    onClose();
  }

  const isCustomPhoto = Boolean(avatarDraft) && avatarDraft.startsWith('data:');

  return (
    <div
      className="share-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Cập nhật ảnh đại diện và hồ sơ"
      onClick={onClose}
    >
      <div
        className="share-modal-card profile-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="share-modal-header">
          <h3>Ảnh đại diện &amp; Hồ sơ</h3>
          <button
            type="button"
            className="share-close-btn"
            onClick={onClose}
            aria-label="Đóng"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="post-form">
          {/* Live Avatar Preview */}
          <div className="profile-avatar-hero">
            <div className="profile-avatar-preview-wrap">
              <Avatar src={avatarDraft} name={nameDraft || currentUser} size={96} />
              <button
                type="button"
                className="profile-cam-badge"
                onClick={() => fileInputRef.current?.click()}
                title="Tải ảnh đại diện từ máy"
                aria-label="Tải ảnh đại diện từ máy"
              >
                <Camera size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="profile-upload-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                <Upload size={15} aria-hidden="true" />
                {uploading ? 'Đang xử lý ảnh...' : 'Tải ảnh đại diện từ máy'}
              </button>

              {isCustomPhoto && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ color: 'var(--color-heart)' }}
                  onClick={() => setAvatarDraft('')}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  Gỡ ảnh
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFileSelect}
            />
          </div>

          {/* Preset Color Avatars */}
          <div className="form-group">
            <label>Hoặc chọn màu Avatar mặc định</label>
            <div className="avatar-presets-row">
              {PRESET_AVATARS.map((preset) => {
                const selected = avatarDraft === preset.value;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    className={`avatar-preset-btn ${selected ? 'selected' : ''}`}
                    style={{ background: preset.value }}
                    onClick={() => setAvatarDraft(preset.value)}
                    title={preset.label}
                    aria-label={`Chọn màu ${preset.label}`}
                  >
                    {selected && <Check size={16} color="#ffffff" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Display Name */}
          <div className="form-group">
            <label htmlFor="profile-name">
              <User size={13} aria-hidden="true" /> Tên hiển thị
            </label>
            <input
              id="profile-name"
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="Nhập tên hiển thị của bạn..."
              maxLength={40}
            />
          </div>

          <div className="share-modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" className="btn btn-primary">
              <Check size={16} aria-hidden="true" />
              Lưu hồ sơ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfileAvatarModal;
