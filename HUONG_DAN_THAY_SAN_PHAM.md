# Hướng Dẫn Thay Ảnh & Sản Phẩm Thật Của Shop

Website **Tiệm Len Mộc** đã được thiết kế để bạn cập nhật sản phẩm mẫu mã thật cực kỳ nhanh — chỉ nằm gọn trong **1 file dữ liệu** và **1 thư mục ảnh**:

## 1. Đổi ảnh Banner Trượt Đầu Trang (4 slide lướt ngang)
1. Copy ảnh sản phẩm đẹp nhất của bạn vào thư mục: `public/images/hero/`
2. Mở file `src/data/catalog.ts`, tìm mục `HERO_SLIDES` và sửa đường dẫn `image`, tiêu đề `title`, mô tả `subtitle` và nút bấm `ctaHref`.
   - Bạn có thể thêm 5, 6 hoặc bao nhiêu slide tùy thích — thanh trượt và bộ ảnh xem trước bên dưới sẽ tự động cập nhật theo!

## 2. Đổi ảnh & Danh Sách Sản Phẩm Thật
1. Copy ảnh vuông (1:1) hoặc dọc nhẹ (4:5) của từng mẫu hoa len / móc khóa vào: `public/images/products/`
2. Mở file `src/data/catalog.ts`, tìm mảng `PRODUCTS` và sửa:
   - `name`: Tên sản phẩm Tiếng Việt
   - `price` & `originalPrice`: Giá bán & giá gốc (VNĐ)
   - `image` & `gallery`: Đường dẫn ảnh chính và ảnh phụ
   - `colors`: Mã màu len có sẵn (tham khảo `YARN_COLORS`)
   - `packagingOptions`: Các tùy chọn gói giấy Kraft, hộp quà, khoen móc kèm phụ phí (nếu có)

## 3. Đổi ảnh Nhành Hoa & Giấy Gói trong Xưởng Tự Mix Bó Hoa (`/dat-theo-yeu-cau`)
1. Chụp từng nhành hoa len tách nền (`.png`) và lưu vào thư mục: `public/images/builder/`
2. Mở file `src/data/bouquetBuilder.ts`, điền đường dẫn vào trường `imageUrl` của từng nhành hoa trong `FLOWER_STEMS` (ví dụ `imageUrl: "/images/builder/tulip-kem.png"`) và chỉnh giá từng cành `price` hoặc giá giấy gói trong `WRAPPING_PAPERS`.

## 4. Đổi Tên Shop, Số Zalo & Địa Chỉ
Mở `src/data/catalog.ts`, sửa cụm `SITE_CONFIG` ở đầu file (`brandName`, `hotline`, `zalo`, `address`, `freeShippingThreshold`) — toàn bộ Header, Footer, nút nhắn Zalo và trang Liên hệ sẽ tự động đổi theo!

## 4. Chạy Web Trên Máy Tính
```bash
npm run dev
```
Sau đó mở trình duyệt truy cập `http://localhost:3000`.
