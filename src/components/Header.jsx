import { BookOpen, GraduationCap, Moon, Sun } from 'lucide-react';

function Header({ theme = 'light', onToggleTheme }) {
  const isDark = theme === 'dark';

  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-brand">
          <div className="header-logo" aria-hidden="true">
            <BookOpen size={22} />
          </div>
          <div>
            <h1>Letters Social Mini</h1>
            <p>Bảng tin lớp Ứng dụng Web &bull; Phiên bản 2.0 (React + Vite)</p>
          </div>
        </div>

        <div className="header-meta">
          <span className="student-pill">
            <GraduationCap size={15} aria-hidden="true" />
            501250289 &bull; Lê Hải Hoàng
          </span>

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
