import { Camera, Moon, Sun } from 'lucide-react';
import Avatar from './Avatar';

function Header({
  theme = 'light',
  onToggleTheme,
  currentUser = 'Lê Hải Hoàng',
  currentAvatar = '',
  onOpenProfile,
}) {
  const isDark = theme === 'dark';

  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-brand">
          <div className="header-logo">
            <img
              src={`${import.meta.env.BASE_URL}logo.svg`}
              alt="Logo Letters Social"
              width={44}
              height={44}
              className="header-logo-img"
            />
          </div>
          <div>
            <h1>Letters Social Mini 2.0</h1>
            <p>Bảng tin lớp Ứng dụng Web &bull; React + Vite</p>
          </div>
        </div>

        <div className="header-meta">
          <button
            type="button"
            className="student-pill profile-pill-btn"
            onClick={onOpenProfile}
            title="Nhấn để đổi ảnh đại diện & tên hồ sơ"
            aria-label="Đổi ảnh đại diện và hồ sơ cá nhân"
          >
            <span className="header-avatar-wrap">
              <Avatar src={currentAvatar} name={currentUser} size={30} />
              <span className="header-cam-dot" aria-hidden="true">
                <Camera size={9} />
              </span>
            </span>
            <span>501250289 &bull; {currentUser}</span>
          </button>

          {onToggleTheme && (
            <button
              type="button"
              className="icon-btn"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              title={isDark ? 'Giao diện sáng' : 'Giao diện tối'}
            >
              {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
              <span>{isDark ? 'Sáng' : 'Tối'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
