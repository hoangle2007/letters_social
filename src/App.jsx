import { useEffect, useState } from 'react';
import { Eye, EyeOff, PlusCircle, RotateCcw } from 'lucide-react';
import Header from './components/Header';
import NewsFeed from './components/NewsFeed';
import Footer from './components/Footer';
import ShareModal from './components/ShareModal';
import { extraSamplePosts, initialPosts } from './data/posts';

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [theme, setTheme] = useState('light');
  const [hiddenIds, setHiddenIds] = useState([]);
  const [sharingPostId, setSharingPostId] = useState(null);

  console.log('Render App');

  const visiblePosts = posts.filter((post) => !hiddenIds.includes(post.id));
  const sharingPost = posts.find((post) => post.id === sharingPostId) || null;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.title = 'Letters Social';
  }, []);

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
    const newComment = {
      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: 'Lê Hải Hoàng',
      time: 'Vừa xong',
      text,
      likes: 0,
      liked: false,
      isSelf: true,
    };
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id
          ? { ...post, comments: [...(post.comments || []), newComment] }
          : post,
      ),
    );
  }

  function handleToggleCommentLike(postId, commentId) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          comments: (post.comments || []).map((cmt) =>
            cmt.id === commentId
              ? {
                  ...cmt,
                  liked: !cmt.liked,
                  likes: cmt.liked ? Math.max(0, (cmt.likes || 0) - 1) : (cmt.likes || 0) + 1,
                }
              : cmt,
          ),
        };
      }),
    );
  }

  function handleDeleteComment(postId, commentId) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          comments: (post.comments || []).filter((cmt) => cmt.id !== commentId),
        };
      }),
    );
  }

  function handleConfirmShare(id) {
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
            onToggleCommentLike={handleToggleCommentLike}
            onDeleteComment={handleDeleteComment}
            onOpenShare={(id) => setSharingPostId(id)}
            onToggleSave={handleToggleSave}
            onHidePost={handleHidePost}
          />
        )}
      </main>

      <Footer />

      {sharingPost && (
        <ShareModal
          post={sharingPost}
          onClose={() => setSharingPostId(null)}
          onConfirmShare={handleConfirmShare}
        />
      )}
    </>
  );
}

export default App;
