# Letters Social Mini 1.0 — Buổi 5 (React + Vite)

- **Sinh viên:** 501250289 — Lê Hải Hoàng
- **Môn học:** Ứng dụng Web (Thực hành Buổi 5)
- **Công nghệ:** React 19, Vite, Lucide React, UI/UX Pro Max Design System, Graphify Architecture Knowledge Graph

## Chức năng đã hoàn thiện theo hướng dẫn Buổi 5

1. **Component, Props & `map()` (`key={post.id}`)**:
   - `Header.jsx`, `Footer.jsx`, `NewsFeed.jsx`, `PostCard.jsx`, `data/posts.js`.
   - Hiển thị 5 bài viết mẫu ban đầu (`Nguyễn Minh Anh`, `Trần Quốc Bảo`, `Lê Hoài Nam`, `Phạm Thu Hà`, `Võ Gia Huy`).
   - Hỗ trợ nút **Bài tập thêm: +2 bài viết mẫu** (Mục VIII) để kiểm chứng `document.title` đổi từ `5 bài viết` sang `7 bài viết`.
2. **State bất biến & Callback (`handleLike`)**:
   - Click nút **Thích** gọi `onLike(post.id)` → cập nhật state bất biến qua `prev.map(...)` và `{ ...post, likes: post.likes + 1 }`.
   - Ghi nhận log `Render App`, `Render NewsFeed`, `Render PostCard: <id>` ra DevTools Console.
3. **Mount / Unmount & `useEffect`**:
   - Nút **Ẩn bảng tin / Hiện bảng tin** gỡ/gắn lại `NewsFeed` để quan sát `NewsFeed: effect cleanup` và `NewsFeed: effect setup` trong `useEffect(..., [])`.
   - `useEffect` đồng bộ `document.title = "Letters Social - <N> bài viết"` chỉ phụ thuộc `[posts.length]` (không chạy lại khi bấm Thích).
4. **UI/UX Pro Max & Phòng Lab + Bản Đồ Cấu Trúc Graphify**:
   - Thiết kế chuẩn Swiss Minimalism + Messenger Social Palette (`#2563EB`, `#6366F1`, `#059669`), hỗ trợ Dark/Light mode, tương phản >= 4.5:1, focus-visible & `prefers-reduced-motion`.
   - Tích hợp **Nhật ký Lifecycle trực quan**, **Bảng Kiểm Thử Mục VII**, **Giải đáp 5 Câu Hỏi Mục VIII**, và **Bản Đồ Cấu Trúc Graphify** (`graphify-out/graph.json`, `graphify-out/GRAPH_REPORT.md`, `public/graph.html`).

## Cài đặt và chạy local

```bash
npm install
npm run dev
```

## Build & Kiểm tra Lint

```bash
npm run lint
npm run build
```

