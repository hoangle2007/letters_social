import { useState } from 'react';
import { PenSquare, Send, ShieldCheck, Tag } from 'lucide-react';

const MAX_CONTENT_LENGTH = 250;
const TOPICS = ['React', 'JavaScript', 'UI/UX', 'Chia sẻ học tập'];

// Hàm khử trùng và chuẩn hóa chuỗi đầu vào (Sanitization - Buổi 6)
function sanitizeText(rawText) {
  return rawText
    .replace(/<[^>]*>/g, '') // Loại bỏ thẻ HTML thô (vd: <script>, <b>)
    .replace(/[ \t]+/g, ' ') // Gộp nhiều dấu cách liên tiếp thành 1 dấu cách
    .trim(); // Xóa khoảng trắng dư ở đầu và cuối
}

function CreatePostForm({ onAddPost }) {
  const [author, setAuthor] = useState('');
  const [topic, setTopic] = useState('React');
  const [content, setContent] = useState('');
  const [errors, setErrors] = useState({});
  const [strictDisable, setStrictDisable] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  function validateForm(cleanAuthor, cleanContent) {
    const nextErrors = {};

    if (!cleanAuthor) {
      nextErrors.author = 'Vui lòng nhập tên tác giả.';
    } else if (cleanAuthor.length < 2) {
      nextErrors.author = 'Tên tác giả phải có ít nhất 2 ký tự.';
    }

    if (!cleanContent) {
      nextErrors.content = 'Nội dung bài viết không được để trống.';
    } else if (cleanContent.length < 5) {
      nextErrors.content = 'Nội dung bài viết cần tối thiểu 5 ký tự.';
    } else if (cleanContent.length > MAX_CONTENT_LENGTH) {
      nextErrors.content = `Nội dung không được vượt quá ${MAX_CONTENT_LENGTH} ký tự.`;
    }

    return nextErrors;
  }

  function handleSubmit(e) {
    e.preventDefault();

    // Bước 1: Khử trùng dữ liệu trước khi kiểm tra
    const cleanAuthor = sanitizeText(author);
    const cleanContent = sanitizeText(content);

    // Bước 2: Xác thực dữ liệu sạch
    const validationErrors = validateForm(cleanAuthor, cleanContent);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSuccessMsg('');
      return;
    }

    // Bước 3: Truyền dữ liệu hợp lệ lên component cha (App)
    onAddPost({
      author: cleanAuthor,
      topic,
      content: cleanContent,
    });

    // Bước 4: Đặt lại form về trạng thái ban đầu
    setAuthor('');
    setTopic('React');
    setContent('');
    setErrors({});
    setSuccessMsg('Đã đăng bài viết mới lên đầu bảng tin!');
    setTimeout(() => setSuccessMsg(''), 2600);
  }

  const isOverLimit = content.length > MAX_CONTENT_LENGTH;
  const isSubmitDisabled =
    strictDisable && (!author.trim() || !content.trim() || isOverLimit);

  return (
    <section className="post-form-card" aria-label="Tạo bài viết mới">
      <div className="post-form-header">
        <div className="post-form-title">
          <PenSquare size={19} color="var(--color-primary)" aria-hidden="true" />
          <h2>Tạo bài viết mới</h2>
        </div>
        <span className="form-badge">
          <ShieldCheck size={13} aria-hidden="true" />
          Sanitize &amp; Validate
        </span>
      </div>

      <form onSubmit={handleSubmit} className="post-form" noValidate>
        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="author">Tên tác giả</label>
            <input
              id="author"
              type="text"
              placeholder="Nhập họ tên của bạn..."
              value={author}
              aria-invalid={Boolean(errors.author)}
              className={errors.author ? 'input-error' : ''}
              onChange={(e) => {
                setAuthor(e.target.value);
                if (errors.author) setErrors((prev) => ({ ...prev, author: '' }));
              }}
            />
            {errors.author && (
              <small className="error-text" role="alert">
                {errors.author}
              </small>
            )}
          </div>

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
        </div>

        <div className="form-group">
          <div className="label-row">
            <label htmlFor="content">Nội dung bài viết</label>
            <span className={`char-counter ${isOverLimit ? 'over' : ''}`}>
              {content.length}/{MAX_CONTENT_LENGTH}
            </span>
          </div>
          <textarea
            id="content"
            rows="3"
            placeholder="Bạn đang nghĩ gì về buổi học hôm nay?"
            value={content}
            aria-invalid={Boolean(errors.content) || isOverLimit}
            className={errors.content || isOverLimit ? 'input-error' : ''}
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

        {successMsg && (
          <div className="form-success" role="status">
            {successMsg}
          </div>
        )}

        <div className="form-footer-row">
          <label className="strict-toggle">
            <input
              type="checkbox"
              checked={strictDisable}
              onChange={(e) => setStrictDisable(e.target.checked)}
            />
            <span>Khóa nút Đăng bài khi thiếu/vượt ký tự</span>
          </label>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitDisabled}
          >
            <Send size={15} aria-hidden="true" />
            Đăng bài
          </button>
        </div>
      </form>
    </section>
  );
}

export default CreatePostForm;
