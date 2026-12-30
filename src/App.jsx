import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Heart,
  Eye,
  EyeOff,
  PlusCircle,
  RotateCcw,
  Search,
  X,
  Activity,
  Trash2,
  Wifi,
  WifiOff,
  MapPinned,
} from 'lucide-react';
import Header from './components/Header';
import CreatePostForm from './components/CreatePostForm';
import NewsFeed from './components/NewsFeed';
import Footer from './components/Footer';
import ShareModal from './components/ShareModal';
import ProfileAvatarModal from './components/ProfileAvatarModal';
import MapView from './components/MapView';
import { formatLocation } from './services/mapLocation';
import { extraSamplePosts, initialPosts } from './data/posts';
import { revokeMediaUrls } from './data/mediaUtils';
import { getPosts, sendPost } from './services/postService';
import {
  createApiLogEntry,
  finishApiLogEntry,
  formatApiLogTime,
} from './services/apiLog';
import { TOPICS } from './data/sanitize';
import {
  clearStoredSocialData,
  loadStoredAuthor,
  loadStoredAvatar,
  loadStoredCustomReactions,
  loadStoredHiddenIds,
  loadStoredPosts,
  loadStoredTheme,
  saveStoredAuthor,
  saveStoredAvatar,
  saveStoredCustomReactions,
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
  const [customReactions, setCustomReactions] = useState(loadStoredCustomReactions);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [sharingPostId, setSharingPostId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [deletedBackup, setDeletedBackup] = useState(null);
  const [apiEnabled, setApiEnabled] = useState(true);
  const [apiLoading, setApiLoading] = useState(true);
  const [apiRefreshing, setApiRefreshing] = useState(false);
  const [apiError, setApiError] = useState('');
  const [sendError, setSendError] = useState('');
  const [apiLogs, setApiLogs] = useState([]);
  const [showApiLogs, setShowApiLogs] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [attachedLocation, setAttachedLocation] = useState(null);

  const undoTimerRef = useRef(null);
  const apiAbortRef = useRef(null);

  function startApiLog(method, label) {
    const entry = createApiLogEntry({ method, label });
    setApiLogs((prev) => [entry, ...prev].slice(0, 50));
    return entry;
  }

  function finishApiLog(entry, result) {
    setApiLogs((prev) =>
      prev.map((item) => (item.id === entry.id ? finishApiLogEntry(item, result) : item)),
    );
  }

  const apiPostCount = useMemo(
    () => posts.filter((post) => String(post.id).startsWith('api-')).length,
    [posts],
  );
  const localPostCount = posts.length - apiPostCount;

  const unhiddenPosts = useMemo(
    () => posts.filter((post) => !hiddenIds.includes(post.id)),
    [posts, hiddenIds],
  );

  const savedCount = useMemo(
    () => unhiddenPosts.filter((post) => post.saved).length,
    [unhiddenPosts],
  );

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return unhiddenPosts.filter((post) => {
      if (activeFilter === 'saved' && !post.saved) return false;
      if (activeFilter === 'liked' && !post.liked) return false;
      if (
        activeFilter !== 'all' &&
        activeFilter !== 'saved' &&
        activeFilter !== 'liked' &&
        post.topic !== activeFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        (post.author || '').toLowerCase().includes(q) ||
        (post.content || '').toLowerCase().includes(q) ||
        (post.topic || '').toLowerCase().includes(q)
      );
    });
  }, [unhiddenPosts, activeFilter, searchQuery]);

  const likedCount = useMemo(
    () => unhiddenPosts.filter((post) => post.liked).length,
    [unhiddenPosts],
  );

  const sharingPost = useMemo(
    () => posts.find((post) => post.id === sharingPostId) || null,
    [posts, sharingPostId],
  );

  const hasActiveFilter = activeFilter !== 'all' || searchQuery.trim().length > 0;

  // Persist posts, hiddenIds, theme, avatar & commenter name to localStorage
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
    saveStoredCustomReactions(customReactions);
  }, [customReactions]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveStoredTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.title = 'Letters Social';
  }, []);

  async function loadApiPosts({ refresh = false } = {}) {
    if (!apiEnabled) {
      const entry = startApiLog('GET', 'Tải bài viết từ API');
      finishApiLog(entry, { status: 'disabled', message: 'API đang tắt' });
      return;
    }
    apiAbortRef.current?.abort();
    const controller = new AbortController();
    apiAbortRef.current = controller;
    const logEntry = startApiLog('GET', refresh ? 'Tải lại bài viết từ API' : 'Tải bài viết từ API');
    if (refresh) setApiRefreshing(true);
    else setApiLoading(true);
    setApiError('');
    try {
      const apiPosts = await getPosts(controller.signal);
      setPosts((prev) => {
        const apiIds = new Set(apiPosts.map((post) => post.id));
        const withoutLoadedApi = prev.filter(
          (post) => !String(post.id).startsWith('api-') || apiIds.has(post.id),
        );
        const existingIds = new Set(withoutLoadedApi.map((post) => post.id));
        return [
          ...withoutLoadedApi,
          ...apiPosts.filter((post) => !existingIds.has(post.id)),
        ];
      });
      finishApiLog(logEntry, { status: 'success', message: `${apiPosts.length} bài viết` });
    } catch (error) {
      if (error?.name === 'AbortError') {
        finishApiLog(logEntry, { status: 'cancelled', message: 'Yêu cầu đã bị hủy' });
      } else {
        const message = error?.message || 'Không tải được bài viết';
        setApiError(message);
        finishApiLog(logEntry, { status: 'error', message });
      }
    } finally {
      if (apiAbortRef.current === controller) apiAbortRef.current = null;
      if (refresh) setApiRefreshing(false);
      else setApiLoading(false);
    }
  }

  useEffect(() => {
    if (apiEnabled) {
      loadApiPosts();
    } else {
      apiAbortRef.current?.abort();
      setApiLoading(false);
      setApiRefreshing(false);
      setApiError('');
      setPosts((prev) => prev.filter((post) => !String(post.id).startsWith('api-')));
    }
    return () => apiAbortRef.current?.abort();
  }, [apiEnabled]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    };
  }, []);

  // Real-time cross-tab synchronization
  useEffect(() => {
    function handleStorageSync(e) {
      if (e.key === STORAGE_KEYS.POSTS && e.newValue) {
        try {
          const synced = JSON.parse(e.newValue);
          if (Array.isArray(synced)) setPosts(synced);
        } catch {
          // Ignore malformed payload
        }
      }
      if (e.key === STORAGE_KEYS.HIDDEN && e.newValue) {
        try {
          const syncedHidden = JSON.parse(e.newValue);
          if (Array.isArray(syncedHidden)) setHiddenIds(syncedHidden);
        } catch {
          // Ignore malformed payload
        }
      }
      if (e.key === STORAGE_KEYS.AUTHOR && e.newValue) {
        setCurrentUser(e.newValue);
      }
      if (e.key === STORAGE_KEYS.AVATAR) {
        setCurrentAvatar(e.newValue || '');
      }
      if (e.key === STORAGE_KEYS.CUSTOM_REACTIONS && e.newValue) {
        try {
          const syncedRx = JSON.parse(e.newValue);
          if (Array.isArray(syncedRx)) setCustomReactions(syncedRx);
        } catch {
          // Ignore malformed payload
        }
      }
    }

    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  async function handleAddPost(newPostData) {
    setSendError('');
    const { location, ...apiPayload } = newPostData;
    const logEntry = startApiLog('POST', 'Gửi bài viết');
    if (!apiEnabled) {
      finishApiLog(logEntry, { status: 'disabled', message: 'API đang tắt · chỉ lưu cục bộ' });
    } else {
      try {
        await sendPost(apiPayload);
        finishApiLog(logEntry, { status: 'success', message: 'Đã gửi thành công (JSONPlaceholder mô phỏng)' });
      } catch (error) {
        const message = error?.message || 'Gửi bài viết thất bại';
        setSendError(message);
        finishApiLog(logEntry, { status: 'error', message });
        throw error;
      }
    }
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
      edited: false,
      comments: [],
      location: location || null,
    };
    setPosts((prev) => [newPost, ...prev]);
    setAttachedLocation(null);
    if (newPostData.author) {
      setCurrentUser(newPostData.author);
    }
    if (activeFilter !== 'all' && activeFilter !== newPost.topic) {
      setActiveFilter('all');
    }
  }

  function handleEditPost(id, cleanContent) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id ? { ...post, content: cleanContent, edited: true } : post,
      ),
    );
  }

  function handleDeletePost(id) {
    const index = posts.findIndex((p) => p.id === id);
    if (index === -1) return;
    const removedPost = posts[index];

    if (deletedBackup) {
      revokeMediaUrls(deletedBackup.post.media);
    }
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);

    setDeletedBackup({ post: removedPost, index });
    setPosts((prev) => prev.filter((post) => post.id !== id));
    if (sharingPostId === id) {
      setSharingPostId(null);
    }

    undoTimerRef.current = setTimeout(() => {
      revokeMediaUrls(removedPost.media);
      setDeletedBackup(null);
    }, 5500);
  }

  function handleUndoDelete() {
    if (!deletedBackup) return;
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    const { post, index } = deletedBackup;
    setPosts((prev) => {
      if (prev.some((p) => p.id === post.id)) return prev;
      const copy = [...prev];
      copy.splice(Math.min(index, copy.length), 0, post);
      return copy;
    });
    setDeletedBackup(null);
  }

  function handleCreateCustomReaction(newReaction) {
    setCustomReactions((prev) => {
      const filtered = prev.filter((r) => r.id !== newReaction.id && r.emoji !== newReaction.emoji);
      return [newReaction, ...filtered].slice(0, 5);
    });
  }

  function handleReact(id, reactionObj) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;

        const prevReactionId = post.userReaction || (post.liked ? 'like' : null);
        const currentCounts =
          post.reactions && typeof post.reactions === 'object'
            ? { ...post.reactions }
            : post.likes > 0
              ? { like: post.likes }
              : {};

        let nextReactionId = reactionObj.id;

        if (prevReactionId === reactionObj.id) {
          // Remove active reaction
          currentCounts[prevReactionId] = Math.max(0, (currentCounts[prevReactionId] || 1) - 1);
          if (currentCounts[prevReactionId] === 0) delete currentCounts[prevReactionId];
          nextReactionId = null;
        } else {
          // Switch from previous reaction if any
          if (prevReactionId) {
            currentCounts[prevReactionId] = Math.max(0, (currentCounts[prevReactionId] || 1) - 1);
            if (currentCounts[prevReactionId] === 0) delete currentCounts[prevReactionId];
          }
          currentCounts[reactionObj.id] = (currentCounts[reactionObj.id] || 0) + 1;
        }

        const totalLikes = Object.values(currentCounts).reduce((sum, n) => sum + n, 0);
        const nextCustomMeta = reactionObj.isCustom
          ? { ...(post.customReactionMeta || {}), [reactionObj.id]: reactionObj }
          : post.customReactionMeta;

        return {
          ...post,
          reactions: currentCounts,
          userReaction: nextReactionId,
          liked: Boolean(nextReactionId),
          likes: totalLikes,
          customReactionMeta: nextCustomMeta,
        };
      }),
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

  function handleTogglePinComment(postId, commentId) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          comments: (post.comments || []).map((cmt) =>
            cmt.id === commentId ? { ...cmt, pinned: !cmt.pinned } : cmt,
          ),
        };
      }),
    );
  }

  function handleToggleHideComment(postId, commentId) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          comments: (post.comments || []).map((cmt) =>
            cmt.id === commentId ? { ...cmt, hidden: !cmt.hidden } : cmt,
          ),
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
    posts.forEach((p) => revokeMediaUrls(p.media));
    clearStoredSocialData();
    setPosts(initialPosts);
    setHiddenIds([]);
    setSearchQuery('');
    setActiveFilter('all');
    setDeletedBackup(null);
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
          submitError={sendError}
          currentUser={currentUser}
          currentAvatar={currentAvatar}
          onOpenProfile={() => setShowProfileModal(true)}
          selectedLocation={attachedLocation}
          onClearAttachedLocation={() => setAttachedLocation(null)}
          onOpenMapPicker={() => {
            setShowMap(true);
            setTimeout(() => {
              document.getElementById('community-map-panel')?.scrollIntoView({ behavior: 'smooth' });
            }, 80);
          }}
        />

        <div className="api-status-panel" aria-live="polite">
          <div className="api-status-copy">
            <strong>Dữ liệu bảng tin</strong>
            <span>Bài mẫu/local: {localPostCount} · API: {apiPostCount}</span>
            <span className={apiEnabled ? 'api-enabled-label' : 'api-disabled-label'}>
              {apiEnabled ? 'API đang bật' : 'API đang tắt · chỉ dùng dữ liệu local'}
            </span>
            {apiLoading && <span role="status">Đang tải bài viết từ API...</span>}
            {!apiLoading && apiError && (
              <span className="api-status-error" role="alert">
                {apiError} · Đang dùng dữ liệu mẫu.
              </span>
            )}
          </div>
          <div className="api-status-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setApiEnabled((prev) => !prev)}
              aria-pressed={apiEnabled}
            >
              {apiEnabled ? <Wifi size={14} aria-hidden="true" /> : <WifiOff size={14} aria-hidden="true" />}
              {apiEnabled ? 'Tắt API' : 'Bật API'}
            </button>
            <button
              type="button"
              className="btn btn-secondary api-reload-btn"
              onClick={() => loadApiPosts({ refresh: true })}
              disabled={!apiEnabled || apiLoading || apiRefreshing}
            >
              <RotateCcw size={14} aria-hidden="true" />
              {apiRefreshing ? 'Đang tải...' : 'Tải lại API'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowApiLogs(true)}
            >
              <Activity size={14} aria-hidden="true" />
              Xem log API ({apiLogs.length})
            </button>
          </div>
        </div>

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

        <div className="map-toggle-row">
          <button type="button" className="btn btn-secondary" onClick={() => setShowMap((prev) => !prev)} aria-expanded={showMap} aria-controls="community-map-panel">
            <MapPinned size={15} aria-hidden="true" />
            {showMap ? 'Ẩn bản đồ' : 'Hiện bản đồ'}
          </button>
        </div>

        {showMap && (
          <section id="community-map-panel" className="map-panel" aria-labelledby="map-panel-title">
            <div className="map-panel-header">
              <div><h2 id="map-panel-title">Bản đồ cộng đồng</h2><p>Chọn vị trí để đính kèm vào bài viết mới.</p></div>
              <p className="map-panel-status" aria-live="polite">{formatLocation(selectedLocation)}</p>
            </div>
            <div className="map-panel-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setAttachedLocation(selectedLocation)}
                disabled={!selectedLocation}
              >
                <MapPinned size={15} aria-hidden="true" />
                Sử dụng vị trí này cho bài đăng
              </button>
              {attachedLocation && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setAttachedLocation(null)}
                >
                  <RotateCcw size={15} aria-hidden="true" />
                  Gỡ vị trí
                </button>
              )}
              <span className="map-panel-confirmation" aria-live="polite">
                {attachedLocation ? 'Đã gắn vị trí cho bài đăng tiếp theo.' : ''}
              </span>
            </div>
            <MapView onLocationChange={setSelectedLocation} />
          </section>
        )}

        {/* Search & Topic / Saved Filter Toolbar */}
        {showFeed && (
          <div className="feed-toolbar" aria-label="Tìm kiếm và lọc bài viết">
            <div className="feed-search-wrap">
              <Search size={16} color="var(--color-muted-fg)" aria-hidden="true" />
              <input
                type="text"
                className="feed-search-input"
                placeholder="Tìm kiếm bài viết theo tác giả, nội dung hoặc chủ đề..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Tìm kiếm bài viết"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="feed-search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="filter-pills-row" role="tablist" aria-label="Lọc theo chủ đề">
              <button
                type="button"
                role="tab"
                aria-selected={activeFilter === 'all'}
                className={`filter-pill ${activeFilter === 'all' ? 'active' : ''}`}
                onClick={() => setActiveFilter('all')}
              >
                Tất cả ({unhiddenPosts.length})
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeFilter === 'saved'}
                className={`filter-pill ${activeFilter === 'saved' ? 'active' : ''}`}
                onClick={() => setActiveFilter('saved')}
              >
                <Bookmark size={12} aria-hidden="true" />
                Đã lưu ({savedCount})
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeFilter === 'liked'}
                className={`filter-pill ${activeFilter === 'liked' ? 'active' : ''}`}
                onClick={() => setActiveFilter('liked')}
              >
                <Heart size={12} aria-hidden="true" />
                Đã thích ({likedCount})
              </button>

              {TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === topic}
                  className={`filter-pill ${activeFilter === topic ? 'active' : ''}`}
                  onClick={() => setActiveFilter(topic)}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
        )}

        {showFeed && (
          <NewsFeed
            posts={filteredPosts}
            totalCount={unhiddenPosts.length}
            hasActiveFilter={hasActiveFilter}
            onResetFilters={() => {
              setSearchQuery('');
              setActiveFilter('all');
            }}
            currentUser={currentUser}
            currentAvatar={currentAvatar}
            customReactions={customReactions}
            onChangeCurrentUser={setCurrentUser}
            onReact={handleReact}
            onCreateCustomReaction={handleCreateCustomReaction}
            onEditPost={handleEditPost}
            onAddComment={handleAddComment}
            onEditComment={handleEditComment}
            onToggleCommentLike={handleToggleCommentLike}
            onDeleteComment={handleDeleteComment}
            onTogglePinComment={handleTogglePinComment}
            onToggleHideComment={handleToggleHideComment}
            onOpenShare={(id) => setSharingPostId(id)}
            onToggleSave={handleToggleSave}
            onHidePost={handleHidePost}
            onDelete={handleDeletePost}
          />
        )}
      </main>

      <Footer />

      {deletedBackup && (
        <div className="global-undo-toast" role="status" aria-live="polite">
          <span>Đã xóa bài viết của {deletedBackup.post.author}</span>
          <button
            type="button"
            className="undo-toast-btn"
            onClick={handleUndoDelete}
          >
            Hoàn tác
          </button>
        </div>
      )}

      {sharingPost && (
        <ShareModal
          post={sharingPost}
          currentUser={currentUser}
          currentAvatar={currentAvatar}
          customReactions={customReactions}
          onClose={() => setSharingPostId(null)}
          onConfirmShare={handleConfirmShare}
        />
      )}

      {showApiLogs && (
        <div className="share-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowApiLogs(false);
        }}>
          <section className="share-modal-card api-log-modal" role="dialog" aria-modal="true" aria-labelledby="api-log-title">
            <div className="share-modal-header">
              <div>
                <h2 id="api-log-title">Luồng log API</h2>
                <p>{apiEnabled ? 'API đang bật' : 'API đang tắt'} · {apiLogs.length} sự kiện gần nhất</p>
              </div>
              <button type="button" className="share-close-btn" onClick={() => setShowApiLogs(false)} aria-label="Đóng log API">
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="api-log-toolbar">
              <span>Giữ tối đa 50 log mới nhất</span>
              <button type="button" className="btn btn-secondary" onClick={() => setApiLogs([])} disabled={apiLogs.length === 0}>
                <Trash2 size={14} aria-hidden="true" /> Xóa log
              </button>
            </div>
            {apiLogs.length === 0 ? (
              <p className="api-log-empty">Chưa có hoạt động API nào.</p>
            ) : (
              <div className="api-log-list">
                {apiLogs.map((log) => (
                  <article className="api-log-entry" key={log.id}>
                    <div className="api-log-entry-head">
                      <strong>{log.method}</strong>
                      <span className={`api-log-status ${log.status}`}>{log.status}</span>
                    </div>
                    <span>{log.label}</span>
                    <small>{formatApiLogTime(log.startedAt)} · {log.durationMs == null ? 'đang xử lý' : `${log.durationMs}ms`}</small>
                    {log.message && <p>{log.message}</p>}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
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
