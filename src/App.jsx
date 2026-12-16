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

  console.log('Render App');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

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
          </div>
        </div>

        {showFeed && <NewsFeed posts={posts} onLike={handleLike} />}
      </main>

      <Footer />
    </>
  );
}

export default App;
