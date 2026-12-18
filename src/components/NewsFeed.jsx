import { useEffect } from 'react';
import { FilterX } from 'lucide-react';
import PostCard from './PostCard';

function NewsFeed({
  posts,
  totalCount,
  hasActiveFilter,
  onResetFilters,
  currentUser,
  currentAvatar,
  onChangeCurrentUser,
  onLike,
  onEditPost,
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
        <h2>
          Bảng tin ({posts.length}
          {hasActiveFilter && totalCount !== posts.length ? ` / ${totalCount}` : ''} bài viết)
        </h2>
      </div>

      {posts.length === 0 ? (
        <div className="feed-empty-state">
          <p>
            {hasActiveFilter
              ? 'Không tìm thấy bài viết nào khớp với bộ lọc hiện tại.'
              : 'Chưa có bài viết nào trên bảng tin. Hãy đăng bài đầu tiên!'}
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onResetFilters}
            >
              <FilterX size={15} aria-hidden="true" />
              Xóa bộ lọc
            </button>
          )}
        </div>
      ) : (
        posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            currentUser={currentUser}
            currentAvatar={currentAvatar}
            onChangeCurrentUser={onChangeCurrentUser}
            onLike={onLike}
            onEditPost={onEditPost}
            onAddComment={onAddComment}
            onEditComment={onEditComment}
            onToggleCommentLike={onToggleCommentLike}
            onDeleteComment={onDeleteComment}
            onOpenShare={onOpenShare}
            onToggleSave={onToggleSave}
            onHidePost={onHidePost}
            onDelete={onDelete}
          />
        ))
      )}
    </section>
  );
}

export default NewsFeed;
