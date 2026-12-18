export const MAX_CONTENT_LENGTH = 250;

export const TOPICS = ['React', 'JavaScript', 'UI/UX', 'Chia sẻ học tập'];

// Hàm khử trùng và chuẩn hóa chuỗi đầu vào (Sanitization - Buổi 6)
export function sanitizeText(rawText) {
  return String(rawText || '')
    .replace(/<[^>]*>/g, '') // Loại bỏ thẻ HTML thô (vd: <script>, <b>)
    .replace(/[ \t]+/g, ' ') // Gộp nhiều dấu cách liên tiếp thành 1 dấu cách
    .trim(); // Xóa khoảng trắng dư ở đầu và cuối
}

