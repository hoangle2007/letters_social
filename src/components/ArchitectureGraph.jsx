import { useState } from 'react';
import { ExternalLink, GitBranch, Network } from 'lucide-react';

const GRAPH_NODES = [
  {
    id: 'main',
    label: 'main.jsx',
    cluster: 'Entry',
    x: 70,
    y: 120,
    color: '#6366f1',
    role: 'Điểm khởi chạy React (createRoot + StrictMode) và nạp index.css.',
    edges: ['Mounts App.jsx'],
  },
  {
    id: 'posts',
    label: 'data/posts.js',
    cluster: 'Data',
    x: 245,
    y: 42,
    color: '#059669',
    role: 'Chứa initialPosts (5 bài gốc), extraSamplePosts (+2 bài tập thêm) và bộ câu hỏi Buổi 5.',
    edges: ['Imported by App.jsx'],
  },
  {
    id: 'app',
    label: 'App.jsx',
    cluster: 'Core State',
    x: 245,
    y: 120,
    color: '#2563eb',
    role: 'Quản lý State posts & showFeed, định nghĩa handleLike(id) bất biến và đồng bộ document.title qua useEffect([posts.length]).',
    edges: ['Renders Header, NewsFeed, LabPanel, Footer', 'Passes posts & onLike via Props'],
  },
  {
    id: 'header',
    label: 'Header.jsx',
    cluster: 'Layout UI',
    x: 445,
    y: 36,
    color: '#0284c7',
    role: 'Hiển thị thương hiệu Letters Social Mini, MSSV 501250289 và nút đổi giao diện Sáng/Tối.',
    edges: ['Receives theme & onToggleTheme'],
  },
  {
    id: 'newsfeed',
    label: 'NewsFeed.jsx',
    cluster: 'Feed Core',
    x: 445,
    y: 120,
    color: '#2563eb',
    role: 'Dùng map() kết xuất danh sách PostCard với key={post.id}; chứa useEffect(..., []) quan sát setup (Mount) & cleanup (Unmount).',
    edges: ['Maps PostCard', 'Emits setup/cleanup lifecycle logs'],
  },
  {
    id: 'postcard',
    label: 'PostCard.jsx',
    cluster: 'Feed Core',
    x: 645,
    y: 120,
    color: '#e11d48',
    role: 'Component hiển thị 1 bài viết (author, time, content, likes) và gọi callback onLike(post.id) khi nhấn Thích.',
    edges: ['Calls onLike(post.id) → App.handleLike'],
  },
  {
    id: 'footer',
    label: 'Footer.jsx',
    cluster: 'Layout UI',
    x: 445,
    y: 204,
    color: '#0284c7',
    role: 'Chân trang bản quyền Letters Social Mini 2026.',
    edges: ['Rendered by App.jsx'],
  },
  {
    id: 'lab',
    label: 'LabPanel.jsx',
    cluster: 'Observability',
    x: 245,
    y: 204,
    color: '#7c3aed',
    role: 'Hiển thị trực tiếp nhật ký vòng đời Lifecycle, bảng kiểm thử Section VII và giải đáp 5 câu hỏi Buổi 5.',
    edges: ['Subscribes to lifecycleBus.js'],
  },
];

const GRAPH_EDGES = [
  { from: 'main', to: 'app', label: 'mount' },
  { from: 'posts', to: 'app', label: 'initialPosts' },
  { from: 'app', to: 'header', label: 'props' },
  { from: 'app', to: 'newsfeed', label: 'posts, onLike' },
  { from: 'newsfeed', to: 'postcard', label: 'map + key' },
  { from: 'app', to: 'footer', label: 'render' },
  { from: 'app', to: 'lab', label: 'metrics' },
];

function getNodeById(id) {
  return GRAPH_NODES.find((n) => n.id === id);
}

function ArchitectureGraph({ postsCount, showFeed }) {
  const [selectedId, setSelectedId] = useState('app');
  const activeNode = getNodeById(selectedId) || GRAPH_NODES[2];

  return (
    <section className="panel-card" aria-label="Bản đồ cấu trúc Graphify">
      <div className="panel-title">
        <span className="panel-title-left">
          <Network size={18} color="var(--color-primary)" aria-hidden="true" />
          <span>Bản Đồ Cấu Trúc Graphify &amp; Luồng Dữ Liệu React</span>
        </span>
        <a
          href="./graph.html"
          target="_blank"
          rel="noreferrer"
          className="btn btn-secondary"
          style={{ minHeight: '36px', padding: '6px 12px', fontSize: '0.78rem', textDecoration: 'none' }}
        >
          <ExternalLink size={14} aria-hidden="true" />
          Mở Graphify Full HTML
        </a>
      </div>

      <p style={{ margin: '0 0 12px', fontSize: '0.86rem', color: 'var(--color-muted-fg)' }}>
        Luồng một chiều: <strong>App</strong> &rarr; <code>posts, onLike</code> (Props) &rarr;{' '}
        <strong>NewsFeed</strong> ({showFeed ? 'Mounted' : 'Unmounted'}) &rarr;{' '}
        <strong>PostCard</strong> ({postsCount} items) &rarr; Callback <code>onLike(id)</code> &rarr;{' '}
        Immutable <code>setPosts</code>. Nhấn vào từng nút bên dưới để xem vai trò chi tiết.
      </p>

      <div className="graph-canvas-wrap">
        <svg
          viewBox="0 0 740 250"
          width="100%"
          style={{ minWidth: '620px', display: 'block' }}
          role="img"
          aria-label="Sơ đồ thành phần và luồng dữ liệu Letters Social Mini"
        >
          <defs>
            <marker
              id="arrow-blue"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
            </marker>
          </defs>

          {/* Edges */}
          {GRAPH_EDGES.map((edge) => {
            const from = getNodeById(edge.from);
            const to = getNodeById(edge.to);
            if (!from || !to) return null;
            const isHighlighted = edge.from === selectedId || edge.to === selectedId;
            const midX = (from.x + to.x) / 2;
            const midY = (from.y + to.y) / 2;

            return (
              <g key={`${edge.from}-${edge.to}`}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={isHighlighted ? '#2563eb' : '#94a3b8'}
                  strokeWidth={isHighlighted ? 2.4 : 1.5}
                  strokeDasharray={edge.from === 'newsfeed' && !showFeed ? '5 4' : undefined}
                  markerEnd="url(#arrow-blue)"
                  opacity={isHighlighted ? 1 : 0.65}
                />
                <text
                  x={midX}
                  y={midY - 6}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fill="var(--color-muted-fg)"
                >
                  {edge.label}
                </text>
              </g>
            );
          })}

          {/* Callback Return Arc from PostCard back to App */}
          <path
            d="M 645 144 Q 445 232 255 144"
            fill="none"
            stroke="#e11d48"
            strokeWidth="1.6"
            strokeDasharray="5 4"
            markerEnd="url(#arrow-blue)"
            opacity="0.8"
          />
          <text
            x="445"
            y="188"
            textAnchor="middle"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
            fill="#e11d48"
          >
            callback onLike(id)
          </text>

          {/* Nodes */}
          {GRAPH_NODES.map((node) => {
            const isSelected = node.id === selectedId;
            const isUnmountedFeed = (node.id === 'newsfeed' || node.id === 'postcard') && !showFeed;
            return (
              <g
                key={node.id}
                className="graph-node"
                onClick={() => setSelectedId(node.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(node.id);
                  }
                }}
                opacity={isUnmountedFeed ? 0.42 : 1}
              >
                <rect
                  x={node.x - 62}
                  y={node.y - 20}
                  width="124"
                  height="40"
                  rx="11"
                  fill="var(--color-surface)"
                  stroke={isSelected ? node.color : 'var(--color-border)'}
                  strokeWidth={isSelected ? 2.8 : 1.5}
                />
                <circle cx={node.x - 46} cy={node.y} r="5" fill={node.color} />
                <text
                  x={node.x - 34}
                  y={node.y + 4}
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                  fill="var(--color-fg)"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="graph-detail-box">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            marginBottom: '6px',
          }}
        >
          <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>
            {activeNode.label}
          </strong>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '3px 9px',
              borderRadius: '999px',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              fontSize: '0.73rem',
              fontFamily: 'var(--font-mono)',
              color: activeNode.color,
            }}
          >
            <GitBranch size={12} aria-hidden="true" />
            Cluster: {activeNode.cluster}
          </span>
        </div>
        <p style={{ margin: '0 0 6px', fontSize: '0.85rem', color: 'var(--color-muted-fg)' }}>
          {activeNode.role}
        </p>
        <div style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--color-fg)' }}>
          Liên kết: {activeNode.edges.join(' • ')}
        </div>
      </div>
    </section>
  );
}

export default ArchitectureGraph;
