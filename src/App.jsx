import { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  FileText,
  Layers,
  Network,
  PlusCircle,
  RotateCcw,
} from 'lucide-react';
import Header from './components/Header';
import NewsFeed from './components/NewsFeed';
import Footer from './components/Footer';
import LabPanel from './components/LabPanel';
import ArchitectureGraph from './components/ArchitectureGraph';
import { extraSamplePosts, initialPosts } from './data/posts';
import { emitLifecycleEvent, subscribeLifecycle } from './data/lifecycleBus';

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [theme, setTheme] = useState('light');
  const [activeView, setActiveView] = useState('feed');
  const [logs, setLogs] = useState([]);
  const [hasUnmountedOnce, setHasUnmountedOnce] = useState(false);
  const [hasRemountedOnce, setHasRemountedOnce] = useState(false);

  console.log('Render App');

  useEffect(() => {
    return subscribeLifecycle((entry) => {
      setLogs((prev) => [entry, ...prev].slice(0, 24));
    });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const nextTitle = `Letters Social - ${posts.length} bài viết`;
    document.title = nextTitle;
    emitLifecycleEvent('title', `useEffect([posts.length]) → document.title = "${nextTitle}"`);
  }, [posts.length]);

  function handleLike(id) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id ? { ...post, likes: post.likes + 1 } : post,
      ),
    );
    emitLifecycleEvent('like', `handleLike(${id}) → Immutable state update (likes + 1)`);
  }

  function handleToggleFeed() {
    setShowFeed((prev) => {
      if (prev) {
        setHasUnmountedOnce(true);
      } else {
        setHasRemountedOnce(true);
      }
      return !prev;
    });
  }

  const hasExtraPosts = posts.length > initialPosts.length;

  function handleToggleExtraPosts() {
    if (hasExtraPosts) {
      setPosts((prev) => prev.slice(0, initialPosts.length));
    } else {
      setPosts((prev) => [...prev, ...extraSamplePosts]);
    }
  }

  const post1Likes = posts.find((p) => p.id === 1)?.likes ?? 0;
  const checklist = [
    { id: 'c1', label: 'Mở trang: hiển thị 5 bài viết ban đầu', done: posts.length >= 5 },
    { id: 'c2', label: 'Thích bài 1 (4 → 5 lượt thích)', done: post1Likes >= 5 },
    { id: 'c3', label: 'Thích bài 1 lần nữa (5 → 6 lượt thích)', done: post1Likes >= 6 },
    { id: 'c4', label: 'Ẩn bảng tin: NewsFeed unmount + cleanup log', done: hasUnmountedOnce },
    { id: 'c5', label: 'Hiện bảng tin: NewsFeed mount lại + setup log', done: hasRemountedOnce },
    {
      id: 'c6',
      label: `Tiêu đề tab: Letters Social - ${posts.length} bài viết`,
      done: true,
    },
  ];

  return (
    <>
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
      />

      <main className="page">
        {/* View Switcher: News Feed vs Graphify Architecture Map */}
        <div className="view-tabs" role="tablist" aria-label="Chế độ xem">
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'feed'}
            className={`view-tab ${activeView === 'feed' ? 'active' : ''}`}
            onClick={() => setActiveView('feed')}
          >
            <Layers size={16} aria-hidden="true" />
            Bảng Tin &amp; Lifecycle
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'graph'}
            className={`view-tab ${activeView === 'graph' ? 'active' : ''}`}
            onClick={() => setActiveView('graph')}
          >
            <Network size={16} aria-hidden="true" />
            Bản Đồ Cấu Trúc Graphify
          </button>
        </div>

        {activeView === 'graph' ? (
          <ArchitectureGraph postsCount={posts.length} showFeed={showFeed} />
        ) : (
          <div className="workspace-grid">
            <div>
              {/* Primary Controls Required by Buổi 5 */}
              <div className="control-bar">
                <div className="control-group">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleToggleFeed}
                  >
                    {showFeed ? (
                      <>
                        <EyeOff size={16} aria-hidden="true" />
                        Ẩn bảng tin
                      </>
                    ) : (
                      <>
                        <Eye size={16} aria-hidden="true" />
                        Hiện bảng tin
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleToggleExtraPosts}
                  >
                    {hasExtraPosts ? (
                      <>
                        <RotateCcw size={15} aria-hidden="true" />
                        Trả về 5 bài gốc
                      </>
                    ) : (
                      <>
                        <PlusCircle size={15} aria-hidden="true" />
                        Bài tập thêm: +2 bài mẫu
                      </>
                    )}
                  </button>
                </div>

                <div className="tab-title-preview" title="Đồng bộ bằng useEffect([posts.length])">
                  <FileText size={14} aria-hidden="true" />
                  <span>Tab:</span>
                  <strong>Letters Social - {posts.length} bài viết</strong>
                </div>
              </div>

              {/* Conditional Rendering: Mount / Unmount NewsFeed */}
              {showFeed ? (
                <NewsFeed posts={posts} onLike={handleLike} />
              ) : (
                <div className="unmounted-banner" role="status">
                  <EyeOff size={32} color="var(--color-muted-fg)" aria-hidden="true" />
                  <h3>NewsFeed đã được gỡ khỏi cây DOM (Unmounted)</h3>
                  <p>
                    Hàm cleanup trong <code>useEffect(..., [])</code> của <code>NewsFeed</code> đã
                    chạy. Nhấn <strong>Hiện bảng tin</strong> để mount lại và quan sát log{' '}
                    <code>NewsFeed: effect setup</code>.
                  </p>
                </div>
              )}
            </div>

            <LabPanel
              logs={logs}
              onClearLogs={() => setLogs([])}
              checklist={checklist}
            />
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}

export default App;
