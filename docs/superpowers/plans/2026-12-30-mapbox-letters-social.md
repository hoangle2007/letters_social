# Mapbox Letters Social Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tích hợp Mapbox GL JS và Geocoder vào Letters Social Mini 4.1, giữ nguyên toàn bộ luồng API, bảng tin, form, tương tác và footer hiện có.

**Architecture:** Tạo `MapView` độc lập chịu trách nhiệm lifecycle Mapbox, marker, click và geocoder; `App` chỉ quản lý trạng thái hiển thị và vị trí đã chọn. Vị trí được truyền vào bài đăng local như metadata tùy chọn, không sửa `postService` hay kỳ vọng JSONPlaceholder lưu trường này.

**Tech Stack:** React 19, Vite 6, Mapbox GL JS, `@mapbox/mapbox-gl-geocoder`, Node test runner, CSS hiện hữu trong `src/index.css`.

**Spec:** `Buổi 9_Thuc_hanh_Mapbox_Letters_Social_Mini_4_1 2.docx` (trích xuất tại `buoi9_extract.txt`).

## Global Constraints

- Cài `mapbox-gl` và `@mapbox/mapbox-gl-geocoder`.
- Đọc token từ `import.meta.env.VITE_MAPBOX_TOKEN`; không hardcode secret/public token thật.
- `.env.local` không được commit; `.gitignore` hiện đã bỏ qua `*.local`.
- Giữ GET/POST, API toggle/log, Like, filter, form validation, localStorage và Footer.
- Không thêm database, router, Firebase; không sửa API contract hoặc `src/services/postService.js`.
- Mapbox map dùng HCM `[106.7009, 10.7769]`, style `streets-v12`, zoom `11`, marker `#e63946`.
- Container phải có chiều cao; desktop 360px, mobile 280px.
- Thiếu token phải hiện cảnh báo rõ ràng và app vẫn dùng được.

## Review Focus

- Thiếu token: render `role="alert"`, không làm crash app.
- Toggle map nhiều lần: chỉ có một instance khi hiển thị và cleanup bằng `map.remove()` khi ẩn/unmount.
- Click map và Geocoder: luôn trả đúng thứ tự `{ lng, lat }`, cập nhật marker và tọa độ.
- Callback đổi identity: lifecycle map không bị khởi tạo lại ngoài ý muốn; dùng callback ref.
- Dark/light theme và mobile: panel dùng token CSS hiện hữu, không phá nền tối sáng hơn vừa chỉnh.

### Task 1: Map location helpers and tests

**Files:**
- Create: `src/services/mapLocation.js`
- Create: `tests/mapLocation.test.js`

**Interfaces:**
- `normalizeLocation(center) -> { lng: number, lat: number } | null`
- `formatLocation(location) -> string`
- `hasMapboxToken(token) -> boolean`

- [x] Viết test cho center hợp lệ, center rỗng, format 5 chữ số và token trống.
- [x] Chạy `node --test tests/mapLocation.test.js`; xác nhận RED trước khi helper tồn tại.
- [x] Implement helper thuần, không import Mapbox.
- [x] Chạy lại focused test; xác nhận GREEN.

### Task 2: MapView lifecycle

**Files:**
- Create: `src/components/MapView.jsx`
- Modify: `package.json`, `package-lock.json`

**Interfaces:**
- `MapView({ onLocationChange })` nhận callback vị trí `{ lng, lat }`.
- Render cảnh báo `role="alert"` khi thiếu `VITE_MAPBOX_TOKEN`.

- [x] Cài hai dependency Mapbox.
- [x] Tạo component dùng ref cho container/map/marker/callback.
- [x] Khởi tạo map HCM, NavigationControl, marker đỏ, click handler và Geocoder `marker:false` với placeholder `Tìm địa điểm...`.
- [x] Cleanup listener, geocoder/control, marker và map khi unmount/ẩn.
- [x] Chạy build để kiểm tra import ESM/CSS của package.

### Task 3: App integration and optional location metadata

**Files:**
- Modify: `src/App.jsx`, `src/components/CreatePostForm.jsx`, `src/components/NewsFeed.jsx`, `src/components/PostCard.jsx`

**Interfaces:**
- App state: `showMap`, `selectedLocation`.
- `CreatePostForm` nhận `selectedLocation` và đưa `location` vào payload nếu có.
- `PostCard` hiển thị `Có vị trí đính kèm` khi `post.location` tồn tại.

- [x] Thêm nút `Hiện bản đồ`/`Ẩn bản đồ` cạnh control bar.
- [x] Render panel title, MapView, tọa độ 5 chữ số và nút dùng vị trí cho bài đăng.
- [x] Giữ API status/log và mọi handler cũ nguyên trạng.
- [x] Truyền location qua form/local post; không gửi location vào `sendPost` contract.

### Task 4: Map styling

**Files:**
- Modify: `src/index.css`

- [x] Thêm `.map-panel`, `.map-container`, status/action styles dùng CSS variables hiện hữu.
- [x] Đặt chiều cao 360px desktop và 280px dưới 600px.
- [x] Bảo đảm focus, overflow, z-index Geocoder và dark/light theme.

### Task 5: Verification and delivery

**Files:**
- No additional source files.

- [x] Chạy `npm test`, `npm run lint`, `npm run build`, `git diff --check`.
- [x] Kiểm tra `.env.local` không tracked và git status chỉ gồm thay đổi hợp lệ.
- [x] Nếu môi trường browser/token cho phép, smoke test DOM/text only; không quay video.
- [x] Commit `feat: integrate Mapbox community map` và push `origin main`.

