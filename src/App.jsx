import { useEffect, useState } from 'react';
import { Eye, EyeOff, PlusCircle, RotateCcw } from 'lucide-react';
import Header from './components/Header';
import CreatePostForm from './components/CreatePostForm';
import NewsFeed from './components/NewsFeed';
import Footer from './components/Footer';
import ShareModal from './components/ShareModal';
import ProfileAvatarModal from './components/ProfileAvatarModal';
import { extraSamplePosts, initialPosts } from './data/posts';
import {
  clearStoredSocialData,
  loadStoredAuthor,
  loadStoredAvatar,
  loadStoredHiddenIds,
  loadStoredPosts,
  loadStoredTheme,
  saveStoredAuthor,
  saveStoredAvatar,
  saveStoredHiddenIds,
  saveStoredPosts,
  saveStoredTheme,
  STORAGE_KEYS,
} from './data/storage';

function App() {
  const [posts, setPosts] = useState(loadStoredPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [theme, setTheme] = useState(loadStoredTheme);
  const [hiddenIds, setHiddenIds] = useState(loadStoredHiddenIds);
  const [currentUser, setCurrentUser] = useState(loadStoredAuthor);
  const [currentAvatar, setCurrentAvatar] = useState(loadStoredAvatar);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [sharingPostId, setSharingPostId] = useState(null);

  console.log('Render App');

  const visiblePosts = posts.filter((post) => !hiddenIds.includes(post.id));
  const sharingPost = posts.find((post) => post.id === sharingPostId) || null;

  // Persist posts, hiddenIds, theme, and commenter name automatically to localStorage
  useEffect(() => {
    saveStoredPosts(posts);
  }, [posts]);

  useEffect(() => {
    saveStoredHiddenIds(hiddenIds);
  }, [hiddenIds]);

  useEffect(() => {
    saveStoredAuthor(currentUser);
  }, [currentUser]);

  useEffect(() => {
    saveStoredAvatar(currentAvatar);
  }, [currentAvatar]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveStoredTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.title = 'Letters Social';
  }, []);

  // Real-time cross-tab synchronization when commenting/liking in another tab
  useEffect(() => {
    function handleStorageSync(e) {
      if (e.key === STORAGE_KEYS.POSTS && e.newValue) {
        try {
          const synced = JSON.parse(e.newValue);
          if (Array.isArray(synced)) setPosts(synced);
        } catch {
          // Ignore malformed storage payload
        }
      }
      if (e.key === STORAGE_KEYS.HIDDEN && e.newValue) {
        try {
          const syncedHidden = JSON.parse(e.newValue);
          if (Array.isArray(syncedHidden)) setHiddenIds(syncedHidden);
        } catch {
          // Ignore malformed storage payload
        }
      }
      if (e.key === STORAGE_KEYS.AUTHOR && e.newValue) {
        setCurrentUser(e.newValue);
      }
      if (e.key === STORAGE_KEYS.AVATAR) {
        setCurrentAvatar(e.newValue || '');
      }
    }

    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  function handleAddPost(newPostData) {
    const now = new Date();
    const formattedTime = now.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const newPost = {
      id: Date.now(),
      author: newPostData.author,
      authorAvatar: newPostData.authorAvatar || currentAvatar,
      topic: newPostData.topic,
      feeling: newPostData.feeling || '',
      time: formattedTime,
      content: newPostData.content,
      media: newPostData.media || [],
      likes: 0,
      liked: false,
      shares: 0,
      saved: false,
      comments: [],
    };
    // Thêm bài viết mới lên đầu danh sách theo nguyên tắc bất biến (Buổi 6)
    setPosts((prev) => [newPost, ...prev]);
    if (newPostData.author) {
      setCurrentUser(newPostData.author);
    }
  }

  function handleDeletePost(id) {
    setPosts((prev) => prev.filter((post) => post.id !== id));
    if (sharingPostId === id) {
      setSharingPostId(null);
    }
  }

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
    const now = Date.now();
    const d = new Date(now);
    const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    const newComment = {
      id: `c-${now}-${Math.random().toString(36).slice(2, 6)}`,
      author: currentUser,
      authorAvatar: currentAvatar,
      time,
      createdAt: now,
      text,
      likes: 0,
      liked: false,
      edited: false,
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

  function handleEditComment(postId, commentId, newText) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          comments: (post.comments || []).map((cmt) =>
            cmt.id === commentId ? { ...cmt, text: newText, edited: true } : cmt,
          ),
        };
      }),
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

  const hasExtraPosts = posts.some((p) => p.id === 6 || p.id === 7);

  function handleToggleExtraPosts() {
    if (hasExtraPosts) {
      setPosts((prev) => prev.filter((p) => p.id !== 6 && p.id !== 7));
    } else {
      setPosts((prev) => {
        const existingIds = new Set(prev.map((p) => p.id));
        const toAdd = extraSamplePosts.filter((p) => !existingIds.has(p.id));
        return [...prev, ...toAdd];
      });
    }
  }

  function handleResetAllData() {
    clearStoredSocialData();
    setPosts(initialPosts);
    setHiddenIds([]);
  }

  function handleSaveProfile({ name, avatar }) {
    setCurrentUser(name);
    setCurrentAvatar(avatar);
  }

  return (
    <>
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        currentUser={currentUser}
        currentAvatar={currentAvatar}
        onOpenProfile={() => setShowProfileModal(true)}
      />

      <main className="page">
        <CreatePostForm
          onAddPost={handleAddPost}
          currentUser={currentUser}
          currentAvatar={currentAvatar}
          onOpenProfile={() => setShowProfileModal(true)}
        />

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

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleResetAllData}
            title="Xóa dữ liệu đã lưu trong trình duyệt và trả về mặc định"
            style={{ fontSize: '0.8rem', padding: '8px 12px', minHeight: '38px' }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            Đặt lại dữ liệu
          </button>
        </div>

        {showFeed && (
          <NewsFeed
            posts={visiblePosts}
            currentUser={currentUser}
            currentAvatar={currentAvatar}
            onChangeCurrentUser={setCurrentUser}
            onLike={handleLike}
            onAddComment={handleAddComment}
            onEditComment={handleEditComment}
            onToggleCommentLike={handleToggleCommentLike}
            onDeleteComment={handleDeleteComment}
            onOpenShare={(id) => setSharingPostId(id)}
            onToggleSave={handleToggleSave}
            onHidePost={handleHidePost}
            onDelete={handleDeletePost}
          />
        )}
      </main>

      <Footer />

      {sharingPost && (
        <ShareModal
          post={sharingPost}
          currentUser={currentUser}
          currentAvatar={currentAvatar}
          onClose={() => setSharingPostId(null)}
          onConfirmShare={handleConfirmShare}
        />
      )}

      {showProfileModal && (
        <ProfileAvatarModal
          currentUser={currentUser}
          currentAvatar={currentAvatar}
          onSaveProfile={handleSaveProfile}
          onClose={() => setShowProfileModal(false)}
        />
      )}
    </>
  );
}

export default App;
