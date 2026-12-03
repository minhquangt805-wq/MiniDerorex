# DecoreX — Tiệm Hoa Len Thủ Công & Xưởng Tự Mix Bó Hoa

Website thương mại điện tử hoa len handmade, móc khóa len, đồ trang trí thủ công và **Xưởng Tự Mix Bó Hoa Thật** thiết kế theo phong cách **Sunlit Editorial × Liquid-Glass** (Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4).

## Tính năng chính
- **240 sản phẩm thật & 2.807 phân loại** đồng bộ giá từ dữ liệu gốc DecoreX, kèm bộ ảnh sản phẩm WebP đã tăng nét (`public/images/decorex/enhanced/`).
- **Xưởng Tự Mix Bó Hoa (`/dat-theo-yeu-cau`)**: Ghép trực tiếp 15 mẫu nhành hoa & thú len tách nền sắc nét vào 6 mẫu giấy gói thật kèm nơ lụa, kéo thả/xoay/lật cành tự nhiên, bật đèn LED đêm và xuất ảnh PNG `1440×1440` HD.
- **Giao diện Liquid-Glass đồng bộ**:
  - Trang chủ & Cửa hàng (`/`, `/san-pham`)
  - Tự mix bó hoa (`/dat-theo-yeu-cau`)
  - Đăng nhập & Tạo tài khoản (`/dang-nhap`)
  - Giỏ hàng (`/gio-hang`)
  - Đặt hàng (`/thanh-toan`)
- **Phân quyền RBAC phía Server (`/api/auth/*`, `/api/orders/*`)**:
  - **Admin**: `admin@decorex.vn` / `Admin@2026` — quản trị đơn hàng, duyệt trạng thái giao hàng và đối soát hoa hồng tại `/admin`.
  - **Khách hàng**: `khachhang@decorex.vn` / `Customer@2026` — đặt hàng và theo dõi tiến độ đơn riêng tại `/tai-khoan`.

## Cách tải về & chạy dự án (dành cho thành viên thiết kế / code tiếp)

```bash
git clone https://github.com/minhquangt805-wq/MiniDerorex.git
cd MiniDerorex
npm install
npm run dev
```

Sau đó mở trình duyệt tại `http://localhost:3000`.
