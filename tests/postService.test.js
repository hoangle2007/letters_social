import test from 'node:test';
import assert from 'node:assert/strict';
import { getPosts, sendPost } from '../src/services/postService.js';

test('getPosts maps API items to feed posts', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'https://jsonplaceholder.typicode.com/posts?_limit=5');
    assert.deepEqual(options, { signal: undefined });
    return new Response(JSON.stringify([{ id: 7, userId: 3, body: 'Nội dung API' }]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  try {
    assert.deepEqual(await getPosts(), [{
      id: 'api-7',
      author: 'Thành viên 3',
      topic: 'Công nghệ',
      content: 'Nội dung API',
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
    }]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('getPosts throws the required error for a failed response', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('', { status: 503 });
  try {
    await assert.rejects(() => getPosts(), { message: 'Không tải được bài viết' });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('sendPost posts the required JSON payload', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'https://jsonplaceholder.typicode.com/posts');
    assert.equal(options.method, 'POST');
    assert.equal(options.headers['Content-Type'], 'application/json');
    assert.deepEqual(JSON.parse(options.body), { title: 'React', body: 'Xin chào', userId: 1 });
    return new Response(JSON.stringify({ id: 101 }), { status: 201 });
  };
  try {
    assert.deepEqual(await sendPost({ topic: 'React', content: 'Xin chào' }), { id: 101 });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('sendPost throws the required error for a failed response', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('', { status: 500 });
  try {
    await assert.rejects(() => sendPost({ topic: 'React', content: 'Xin chào' }), {
      message: 'Gửi bài viết thất bại',
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
