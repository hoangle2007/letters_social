import {
  Activity,
  CheckCircle2,
  ChevronDown,
  Circle,
  HelpCircle,
  ListChecks,
  Trash2,
} from 'lucide-react';
import { BUOI_5_QA } from '../data/posts';

function LabPanel({ logs, onClearLogs, checklist }) {
  return (
    <aside className="panel-stack" aria-label="Bảng quan sát Lifecycle và Kiểm thử">
      {/* 1. Live Lifecycle & Effect Monitor */}
      <section className="panel-card">
        <div className="panel-title">
          <span className="panel-title-left">
            <Activity size={17} color="var(--color-accent)" aria-hidden="true" />
            <span>Nhật Ký Lifecycle &amp; Effect</span>
          </span>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClearLogs}
            style={{ minHeight: '34px', padding: '4px 10px', fontSize: '0.76rem' }}
            aria-label="Xóa nhật ký"
          >
            <Trash2 size={13} aria-hidden="true" />
            Xóa log
          </button>
        </div>

        <div className="log-list" role="log" aria-live="polite">
          {logs.length === 0 ? (
            <div style={{ fontSize: '0.82rem', color: 'var(--color-muted-fg)', padding: '8px 0' }}>
              Chưa có sự kiện mới. Nhấn Thích hoặc Ẩn/Hiện bảng tin để quan sát (mở thêm F12 Console).
            </div>
          ) : (
            logs.map((item) => (
              <div key={item.id} className={`log-item ${item.type}`}>
                <span>{item.message}</span>
                <span className="log-time">{item.time}</span>
              </div>
            ))
          )}
        </div>
      </section>

      {/* 2. Section VII Verification Checklist */}
      <section className="panel-card">
        <div className="panel-title">
          <span className="panel-title-left">
            <ListChecks size={17} color="var(--color-primary)" aria-hidden="true" />
            <span>Kiểm Thử Buổi 5 (Mục VII)</span>
          </span>
        </div>

        <ul className="checklist">
          {checklist.map((step) => (
            <li
              key={step.id}
              className={`checklist-item ${step.done ? 'done' : ''}`}
            >
              {step.done ? (
                <CheckCircle2 size={16} color="var(--color-accent)" aria-hidden="true" />
              ) : (
                <Circle size={16} color="var(--color-muted-fg)" aria-hidden="true" />
              )}
              <span>{step.label}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. Section VIII Q&A */}
      <section className="panel-card">
        <div className="panel-title">
          <span className="panel-title-left">
            <HelpCircle size={17} color="var(--color-secondary)" aria-hidden="true" />
            <span>Giải Đáp Lý Thuyết (Mục VIII)</span>
          </span>
        </div>

        <div className="qa-list">
          {BUOI_5_QA.map((qa) => (
            <details key={qa.id} className="qa-item">
              <summary>
                <span>{qa.question}</span>
                <ChevronDown size={15} aria-hidden="true" />
              </summary>
              <div className="qa-answer">{qa.answer}</div>
            </details>
          ))}
        </div>
      </section>
    </aside>
  );
}

export default LabPanel;
