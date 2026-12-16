import { useEffect } from 'react';
import PostCard from './PostCard';
import { emitLifecycleEvent } from '../data/lifecycleBus';

function NewsFeed({ posts, onLike }) {
  console.log('Render NewsFeed');

  useEffect(() => {
    console.log('NewsFeed: effect setup');
    emitLifecycleEvent('setup', 'NewsFeed: effect setup (Mount)');

    return () => {
      console.log('NewsFeed: effect cleanup');
      emitLifecycleEvent('cleanup', 'NewsFeed: effect cleanup (Unmount)');
    };
  }, []);

  return (
    <section className="feed" aria-label="Danh sách bài viết">
      <div className="feed-header">
        <h2>Bảng tin ({posts.length} bài viết)</h2>
        <span className="feed-status">
          <span className="status-dot" aria-hidden="true" />
          Mounted
        </span>
      </div>

      {posts.map((post) => (
        <PostCard key={post.id} post={post} onLike={onLike} />
      ))}
    </section>
  );
}

export default NewsFeed;
