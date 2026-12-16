import { useEffect, useState } from 'react';
import { Eye, EyeOff, PlusCircle, RotateCcw } from 'lucide-react';
import Header from './components/Header';
import NewsFeed from './components/NewsFeed';
import Footer from './components/Footer';
import { extraSamplePosts, initialPosts } from './data/posts';

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [theme, setTheme] = useState('light');
  const [hiddenIds, setHiddenIds] = useState([]);

  console.log('Render App');

  const visiblePosts = posts.filter((post) => !hiddenIds.includes(post.id));

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.title = `Letters Social - ${visiblePosts.length} bài viết`;
  }, [visiblePosts.length]);

  function handleLike(id) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              likes: post.liked ? post.likes - 1 : post.likes + 1,
            }
          : post,
      ),
    );
  }

  function handleAddComment(id, text) {
    const now = new Date();
    const time = now.toTimeString().slice(0, 5);
    const newComment = {
      id: `c-${Date.now()}`,
      author: 'Lê Hải Hoàng',
      time,
      text,
    };
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id
          ? { ...post, comments: [...(post.comments || []), newComment] }
          : post,
      ),
    );
  }

  function handleShare(id) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id ? { ...post, shares: (post.shares || 0) + 1 } : post,
      ),
    );
  }

  function handleToggleSave(id) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id ? { ...post, saved: !post.saved } : post,
      ),
    );
  }

  function handleHidePost(id) {
    setHiddenIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  const hasExtraPosts = posts.length > initialPosts.length;

  function handleToggleExtraPosts() {
    if (hasExtraPosts) {
      setPosts((prev) => prev.slice(0, initialPosts.length));
    } else {
      setPosts((prev) => [...prev, ...extraSamplePosts]);
    }
  }

  return (
    <>
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
      />

      <main className="page">
        <div className="control-bar">
          <div className="control-group">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowFeed((prev) => !prev)}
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
                  Thêm 2 bài mẫu
                </>
              )}
            </button>

            {hiddenIds.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setHiddenIds([])}
              >
                <RotateCcw size={15} aria-hidden="true" />
                Khôi phục {hiddenIds.length} bài đã ẩn
              </button>
            )}
          </div>
        </div>

        {showFeed && (
          <NewsFeed
            posts={visiblePosts}
            onLike={handleLike}
            onAddComment={handleAddComment}
            onShare={handleShare}
            onToggleSave={handleToggleSave}
            onHidePost={handleHidePost}
          />
        )}
      </main>

      <Footer />
    </>
  );
}

export default App;
