import { useEffect } from 'react';
import PostCard from './PostCard';

function NewsFeed({
  posts,
  currentUser,
  currentAvatar,
  onChangeCurrentUser,
  onLike,
  onAddComment,
  onEditComment,
  onToggleCommentLike,
  onDeleteComment,
  onOpenShare,
  onToggleSave,
  onHidePost,
  onDelete,
}) {
  console.log('Render NewsFeed');

  useEffect(() => {
    console.log('NewsFeed: effect setup');
    return () => console.log('NewsFeed: effect cleanup');
  }, []);

  return (
    <section className="feed" aria-label="Danh sách bài viết">
      <div className="feed-header">
        <h2>Bảng tin ({posts.length} bài viết)</h2>
      </div>

      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          currentUser={currentUser}
          currentAvatar={currentAvatar}
          onChangeCurrentUser={onChangeCurrentUser}
          onLike={onLike}
          onAddComment={onAddComment}
          onEditComment={onEditComment}
          onToggleCommentLike={onToggleCommentLike}
          onDeleteComment={onDeleteComment}
          onOpenShare={onOpenShare}
          onToggleSave={onToggleSave}
          onHidePost={onHidePost}
          onDelete={onDelete}
        />
      ))}
    </section>
  );
}

export default NewsFeed;
