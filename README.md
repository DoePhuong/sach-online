# Phòng Đọc & Mượn Sách (Concept Demo)

Web tĩnh (thuần HTML/CSS/JS) minh họa tính năng **Xem/Viết Review sách**, **Mượn/Trả 1 chạm**, và **Mở khóa bản PDF nguồn** sau khi mượn — sẵn sàng deploy trực tiếp lên **GitHub Pages** mà không cần bước build.

## Cấu trúc dự án

- `index.html` — Giao diện chính và modal chi tiết sách / review / xem PDF.
- `styles.css` — Giao diện phong cách tiệm sách biên tập (nền giấy kem ấm, chữ serif + sans-serif).
- `app.js` — Logic lọc trạng thái, Mượn/Trả 1 chạm, chấm sao & viết review, lưu tạm vào `localStorage`, nút Reset dữ liệu demo.
- `data/books.js` — Cấu hình đường dẫn PDF nguồn (`LIBRARY_CONFIG`) và danh sách 3 quyển sách mẫu (`DEFAULT_BOOKS`).
- `assets/library-sample.pdf` — File PDF mẫu 3 trang (mỗi trang tương ứng 1 quyển sách mẫu).
- `.nojekyll` — Giúp GitHub Pages phục vụ thẳng file tĩnh không qua Jekyll.

## Cách thay file PDF thật và sửa dữ liệu sách

1. Đưa file PDF tổng hợp của bạn vào thư mục `assets/` (ví dụ ghi đè lên `assets/library-sample.pdf` hoặc đổi tên và sửa lại `pdfSource` trong `data/books.js`).
   - Lưu ý giới hạn GitHub Pages: file đơn nên nhỏ hơn 50MB (giới hạn cứng của GitHub là 100MB).
2. Mở `data/books.js` và cập nhật:
   - Thông tin từng quyển (`title`, `subtitle`, `author`, `genre`, `year`, `pages`, `summary`, `editorialQuote`, `reviews`).
   - Trường `pdfPage`: số trang bắt đầu của quyển sách đó bên trong file PDF nguồn (`#page=1`, `#page=2`, `#page=3`...).

## Chạy thử trên máy

- Bạn có thể mở trực tiếp `index.html` bằng trình duyệt, hoặc chạy server tĩnh nội bộ để test tính năng nhúng PDF sát với môi trường GitHub Pages nhất:

```bash
python3 -m http.server 8080
```

Sau đó truy cập `http://localhost:8080`.

## Deploy lên GitHub Pages

1. Tạo repository mới trên GitHub và đẩy toàn bộ mã nguồn lên nhánh `main`:

```bash
git init
git add .
git commit -m "Initial static book concept demo"
git branch -M main
git remote add origin <URL_REPO_CUA_BAN>
git push -u origin main
```

2. Trên GitHub, vào **Settings → Pages**.
3. Ở mục **Build and deployment → Source**, chọn **Deploy from a branch**, chọn nhánh `main` và thư mục `/ (root)`, rồi bấm **Save**.
4. Chờ khoảng 1–2 phút, GitHub sẽ cung cấp đường dẫn `https://<username>.github.io/<repo-name>/`.
