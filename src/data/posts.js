export const initialPosts = [
  { id: 1, author: 'Nguyễn Minh Anh', time: '08:30', content: 'Hôm nay bắt đầu học React!', likes: 4 },
  { id: 2, author: 'Trần Quốc Bảo', time: '09:15', content: 'Mình vừa tạo Component đầu tiên.', likes: 7 },
  { id: 3, author: 'Lê Hoài Nam', time: '10:00', content: 'Props giúp tái sử dụng giao diện.', likes: 2 },
  { id: 4, author: 'Phạm Thu Hà', time: '11:20', content: 'State thay đổi, giao diện cập nhật.', likes: 9 },
  { id: 5, author: 'Võ Gia Huy', time: '13:45', content: 'Cùng xây dựng Letters Social Mini!', likes: 3 },
];

export const extraSamplePosts = [
  {
    id: 6,
    author: 'Lê Hải Hoàng',
    time: '14:20',
    content: 'useEffect đồng bộ document.title chỉ chạy lại khi posts.length thay đổi!',
    likes: 6,
  },
  {
    id: 7,
    author: 'Đặng Khánh Linh',
    time: '15:05',
    content: 'Ẩn/hiện NewsFeed giúp quan sát rõ vòng đời Mount (setup) và Unmount (cleanup).',
    likes: 5,
  },
];

export const BUOI_5_QA = [
  {
    id: 'q1',
    question: '1. Rendering khác DOM Commit như thế nào?',
    answer:
      'Rendering là bước React gọi hàm Component để tính toán cây Virtual DOM (UI mô tả mới) dựa trên Props và State. DOM Commit mới là bước React so sánh sự khác biệt (Reconciliation) và chỉ cập nhật đúng những node DOM thật thay đổi trên trình duyệt — vì vậy Render lại không đồng nghĩa vẽ lại toàn bộ DOM.',
  },
  {
    id: 'q2',
    question: '2. Vì sao không sửa trực tiếp post.likes++ trong State?',
    answer:
      'React phát hiện thay đổi bằng so sánh tham chiếu nông (Object.is). Nếu mutate trực tiếp post.likes++, tham chiếu mảng/đối tượng cũ không đổi nên React có thể bỏ qua render, gây lệch dữ liệu và phá vỡ tính dự đoán của Pure Component. Luôn tạo mảng và bản sao mới bằng prev.map(...) và { ...post, likes: post.likes + 1 }.',
  },
  {
    id: 'q3',
    question: '3. Vì sao cần key={post.id} khi dùng map()?',
    answer:
      'Key ổn định (dùng ID duy nhất thay vì index) giúp React nhận diện chính xác từng PostCard nào được giữ nguyên, sửa đổi, thêm mới hoặc xóa khi đối chiếu danh sách, tránh lỗi tái sử dụng nhầm trạng thái và tối ưu hiệu năng DOM Commit.',
  },
  {
    id: 'q4',
    question: '4. Điều gì xảy ra khi NewsFeed bị unmount?',
    answer:
      'Khi showFeed chuyển thành false, React gỡ NewsFeed và toàn bộ các PostCard con khỏi cây DOM thật, giải phóng state cục bộ của chúng và chạy hàm cleanup trả về từ useEffect(() => { ... return () => cleanup }, []) để dọn tài nguyên/listener.',
  },
  {
    id: 'q5',
    question: '5. useEffect có phải công cụ xử lý mọi sự kiện click không?',
    answer:
      'Không. Các hành động do người dùng kích hoạt trực tiếp như nhấn nút Thích phải được xử lý ngay trong Event Handler (handleLike). useEffect chỉ dùng để đồng bộ component với hệ thống bên ngoài React (ví dụ: document.title, timer, WebSocket, DOM subscription).',
  },
];
