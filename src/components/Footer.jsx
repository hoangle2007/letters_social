import { useRef, useState } from 'react';
import { MessageSquarePlus, Send } from 'lucide-react';

function Footer() {
  const feedbackRef = useRef(null);
  const [notice, setNotice] = useState('');
  const [isError, setIsError] = useState(false);

  function handleFeedbackSubmit(e) {
    e.preventDefault();
    const rawValue = feedbackRef.current.value.trim();
    if (!rawValue) {
      setIsError(true);
      setNotice('Vui lòng nhập góp ý trước khi gửi.');
      feedbackRef.current.focus();
      return;
    }
    const cleanValue = rawValue.replace(/<[^>]*>/g, '').replace(/[ \t]+/g, ' ').trim();
    setIsError(false);
    setNotice(`Đã ghi nhận góp ý: "${cleanValue}"`);
    feedbackRef.current.value = '';
  }

  return (
    <footer className="footer">
      <div className="footer-inner">
        <p className="footer-copy">
          &copy; 2026 | Letters Social Mini 2.0 &bull; SV: 501250289 - Lê Hải Hoàng
        </p>

        {/* Uncontrolled Component Form với useRef (Buổi 6 - Mục VI) */}
        <form onSubmit={handleFeedbackSubmit} className="footer-feedback-form">
          <div className="footer-input-wrap">
            <MessageSquarePlus size={15} color="var(--color-muted-fg)" aria-hidden="true" />
            <input
              ref={feedbackRef}
              type="text"
              className="footer-input"
              placeholder="Góp ý nhanh cho lớp học (Uncontrolled useRef)..."
              aria-label="Góp ý nhanh cho lớp học"
            />
          </div>
          <button type="submit" className="btn btn-primary footer-submit-btn">
            <Send size={14} aria-hidden="true" />
            Gửi góp ý
          </button>
        </form>

        {notice && (
          <p
            className={`footer-notice ${isError ? 'error' : 'success'}`}
            role="status"
          >
            {notice}
          </p>
        )}
      </div>
    </footer>
  );
}

export default Footer;
