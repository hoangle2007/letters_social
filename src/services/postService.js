const API_URL = 'https://jsonplaceholder.typicode.com/posts';

export async function getPosts(signal) {
  const response = await fetch(`${API_URL}?_limit=5`, { signal });
  if (!response.ok) throw new Error('Không tải được bài viết');

  const items = await response.json();
  return items.map((item) => ({
    id: `api-${item.id}`,
    author: `Thành viên ${item.userId}`,
    topic: 'Công nghệ',
    content: item.body,
    authorAvatar: '',
    feeling: '',
    time: '',
    media: [],
    likes: 0,
    liked: false,
    shares: 0,
    saved: false,
    edited: false,
    comments: [],
  }));
}

export async function sendPost(post) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: post.topic, body: post.content, userId: 1 }),
  });
  if (!response.ok) throw new Error('Gửi bài viết thất bại');
  return response.json();
}
