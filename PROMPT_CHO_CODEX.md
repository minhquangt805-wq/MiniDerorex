# BỘ PROMPT CHUẨN ĐỂ GIAO VIỆC CHO CODEX

Thư mục này đã được chuẩn bị sẵn như một **Bộ Hồ Sơ Thiết Kế (Design Handoff Kit)** hoàn chỉnh cho **OpenAI Codex** (hoặc Cursor / Claude Code / Windsurf), bao gồm:
- `AGENTS.md` — File chỉ dẫn tự động mà Codex sẽ tự đọc ngay khi mở thư mục.
- `DESIGN_SPEC.md` — Đặc tả chi tiết màu sắc, font Tiếng Việt, bố cục 6 trang và trải nghiệm mua hàng chuẩn Việt Nam.
- `SEED_DATA.json` — Dữ liệu mẫu Tiếng Việt chuẩn (hoa len, móc khóa len, thú bông len, chậu để bàn, bài viết blog — tuyệt đối không lẫn mũ/túi/kẹp tóc).
- `mockups/` — 4 bản ảnh UI thiết kế mẫu (`01-trang-chu-hoa-len.jpg`, `02-cua-hang-san-pham.jpg`, `03-goc-dan-moc-blog.jpg`, `04-chi-tiet-san-pham.jpg`).

---

## CÁCH DÙNG NHANH NHẤT
1. Mở terminal hoặc trình soạn thảo tại thư mục:
   `C:\Users\Bach\.gemini\antigravity\scratch\thiet-ke-web-hoa-len` (hoặc copy cả thư mục này sang nơi bạn muốn tạo project).
2. Mở **Codex** trong thư mục đó và dán **Prompt Tổng (All-in-One)** bên dưới (hoặc dùng bộ **3 Prompt chia nhỏ theo giai đoạn** nếu muốn kiểm duyệt từng bước).

---

## LỰA CHỌN 1: MASTER PROMPT (DÁN 1 LẦN ĐỂ CODEX LÀM TRỌN BỘ)

> *Mặc định bên dưới dùng **Next.js (App Router) + TypeScript + Tailwind CSS** vì tối ưu SEO bán hàng tại Việt Nam và chạy cực mượt. Nếu bạn muốn dùng công nghệ khác (ví dụ React + Vite hoặc HTML/CSS/JS hoặc Laravel/NodeJS), chỉ cần sửa dòng đầu tiên ở mục Công nghệ.*

```text
Hãy đóng vai một Senior Frontend Architect & UI/UX Engineer. Nhiệm vụ của bạn là xây dựng hoàn chỉnh website thương mại điện tử bán Hoa Len & Đồ Thủ Công Bằng Len Handmade mang tên "Tiệm Len Mộc" dành cho khách hàng Việt Nam, dựa sát 100% vào hồ sơ thiết kế có sẵn trong thư mục hiện tại.

1. ĐỌC TÀI LIỆU & ĐỐI CHIẾU ẢNH THIẾT KẾ TRƯỚC KHI CODE:
- Đọc kỹ `AGENTS.md`, `DESIGN_SPEC.md` và nạp dữ liệu từ `SEED_DATA.json`.
- Quan sát kỹ 4 file ảnh giao diện mẫu trong thư mục `mockups/`:
  + `mockups/01-trang-chu-hoa-len.jpg`: Bố cục Trang chủ (Hero hoa len hai bên viền + tiêu đề Serif chính giữa + mảng màu nước be yến mạch "Chuyện Của Tiệm Len ?" + thanh 4 cam kết thủ công).
  + `mockups/02-cua-hang-san-pham.jpg`: Trang Cửa hàng (Banner Bộ Sưu Tập Hoa Tulip Len + Toolbar + Lưới 3x3 sản phẩm bên trái + Sidebar bộ lọc Danh mục, Màu len, Kích cỡ, Khoảng giá bên phải).
  + `mockups/03-goc-dan-moc-blog.jpg`: Trang Blog "Góc Đan Móc" (Danh sách bài viết ngang bên trái + Sidebar Chuyên mục, Bài mới, Từ khóa bên phải).
  + `mockups/04-chi-tiet-san-pham.jpg`: Trang Chi tiết sản phẩm (Gallery ảnh vuông + chọn tone màu len + chọn quy cách gói quà/khoen móc + ô nhập lời chúc viết thiệp tay miễn phí + Sản phẩm mua kèm).

2. CÔNG NGHỆ SỬ DỤNG:
- Khởi tạo dự án với Next.js (App Router), TypeScript, Tailwind CSS và `lucide-react`.
- Cấu hình Google Fonts hỗ trợ đầy đủ dấu Tiếng Việt (`subsets: ['vietnamese']`):
  + Heading Serif: `Cormorant Garamond` (weights 500, 600, 700, italic).
  + Body & UI Sans-serif: `Be Vietnam Pro` (weights 400, 500, 600).
- Thiết lập hệ màu CSS Variables theo đúng `DESIGN_SPEC.md`: nền chính trắng kem `#FAF7F2`, nền card `#F4EFE6`, nền vệt màu nước be yến mạch `#EDE5DA`, chữ chính nâu Espresso `#2C241E`, màu nhấn đất nung `#B87D5B` và xanh lá trầm `#7D8C75`.

3. RÀNG BUỘC NGHIÊM NGẶT VỀ NỘI DUNG & SẢN PHẨM:
- Giao diện Tiếng Việt 100%, văn phong ấm áp, tinh tế, mộc mạc. Không để sót bất kỳ nhãn tiếng Anh hay chữ Lorem ipsum nào.
- CHỈ kinh doanh: Bó hoa len thành phẩm, Hoa lẻ & Chậu hoa len để bàn, Móc khóa len handmade (thú mini, hoa mini, trái cây len), Thú bông len Amigurumi, Dây treo xe bằng len và Set hộp quà tặng bằng len.
- TUYỆT ĐỐI KHÔNG xuất hiện mũ len, túi xách, kẹp tóc, khăn choàng, quần áo hay phụ kiện thời trang ở bất kỳ đâu (từ menu, bộ lọc, sản phẩm, blog đến gợi ý tìm kiếm).
- Mọi giá tiền định dạng chuẩn VNĐ (ví dụ `185.000₫`). Cấu hình tên shop, hotline, ngưỡng freeship trong một file hằng số tập trung để tôi dễ chỉnh sửa sau này.

4. CÁC TRANG & TÍNH NĂNG CẦN HOÀN THIỆN ĐẦY ĐỦ (HOẠT ĐỘNG THẬT 100%):
- Header & Footer đồng bộ: Topbar thông báo freeship đơn từ 299.000₫, menu điều hướng, ô tìm kiếm nhanh có gợi ý kết quả tức thì, danh sách Yêu thích và Slide-over Mini Cart Drawer bên phải (có thanh tiến trình tính số tiền còn thiếu để được Freeship).
- Trang chủ (`/`): Hero tái hiện bố cục hoa len hai bên + khối câu chuyện nền màu nước be yến mạch có đường cắt lượn sóng mềm mại + dải 4 cam kết thủ công + Bento danh mục nổi bật + Sản phẩm yêu thích có Tabs lọc nhanh + Banner đặt phối mẫu riêng + Đánh giá khách hàng + Bài viết mới.
- Trang Cửa hàng (`/san-pham`): Banner đầu trang, chuyển đổi chế độ xem Grid 3 cột / List, sắp xếp (Bán chạy, Mới nhất, Giá tăng/giảm), Sidebar bộ lọc bên phải hoạt động thật kết hợp được nhiều điều kiện cùng lúc (Danh mục, Chấm màu len có tooltip, Kích cỡ, Khoảng giá VNĐ, Dịp tặng quà) và tự chuyển thành Drawer lọc mượt mà trên Mobile. Có modal Xem nhanh (Quick View).
- Trang Chi tiết sản phẩm (`/san-pham/[slug]`): Đổi biến thể màu len, chọn quy cách gói quà/khoen móc (tự cộng giá phụ thu nếu có), ô nhập "Lời nhắn viết tay lên thiệp miễn phí" lưu thẳng vào từng món trong giỏ hàng, Tabs mô tả/cách vệ sinh đồ len/đánh giá, và gợi ý Sản phẩm mua kèm.
- Trang Giỏ hàng (`/gio-hang`) & Thanh toán Việt Nam (`/thanh-toan`): Áp mã giảm giá (`MOI10`, `FREESHIP`), form người nhận kiểm tra số điện thoại VN hợp lệ, chọn Tỉnh/Thành - Quận/Huyện - Phường/Xã, tùy chọn gửi quà ẩn giá, chọn Giao tiêu chuẩn 25.000₫ hoặc Giao hỏa tốc 2h nội thành 45.000₫, chọn phương thức thanh toán (COD, Chuyển khoản hiển thị mã VietQR minh họa, Ví MoMo) và màn hình Đặt hàng thành công có mã đơn.
- Trang Góc đan móc (`/goc-dan-moc` & `/goc-dan-moc/[slug]`): Tìm kiếm bài viết, lọc theo chuyên mục và tag từ khóa, đọc bài chi tiết kèm gợi ý sản phẩm liên quan.
- Trang Đặt làm theo yêu cầu (`/dat-theo-yeu-cau`) & Liên hệ (`/lien-he`): Form gửi yêu cầu phối bó hoa riêng hoặc đặt móc khóa số lượng lớn.

5. KIỂM TRA CHẤT LƯỢNG TRƯỚC KHI BÀN GIAO:
- Đảm bảo giao diện responsive đẹp trên cả Mobile (375px), Tablet (768px) và Desktop (1280px+).
- Tạo bộ hình ảnh minh họa / visual cards đồng bộ, thẩm mỹ cho từng sản phẩm và dễ dàng thay ảnh thật trong `SEED_DATA.json`.
- Chạy `npm run build` và sửa triệt để mọi lỗi TypeScript/ESLint cho tới khi build thành công 100%.
```

---

## LỰA CHỌN 2: CHIA LÀM 3 PROMPT THEO GIAI ĐOẠN (NẾU MUỐN KIỂM SOÁT KỸ TỪNG BƯỚC)

### Bước 1 — Dựng Khung Dự Án, Design System & Trang Chủ
```text
Hãy đọc `AGENTS.md`, `DESIGN_SPEC.md`, `SEED_DATA.json` và xem ảnh `mockups/01-trang-chu-hoa-len.jpg`.
Khởi tạo dự án Next.js (App Router) + TypeScript + Tailwind CSS, cài đặt Google Fonts `Cormorant Garamond` và `Be Vietnam Pro` (subset `vietnamese`), khai báo đầy đủ bảng màu Trắng kem - Nâu be mộc mạc trong `globals.css`, dựng State quản lý Giỏ hàng + Yêu thích lưu `localStorage`, làm hoàn chỉnh Header (kèm Tìm kiếm nhanh & Mini Cart Drawer), Footer chuẩn Việt Nam và toàn bộ Trang Chủ (`/`). Đảm bảo tuyệt đối không có mũ, túi xách hay kẹp tóc len. Kiểm tra chạy mượt không lỗi TypeScript.
```

### Bước 2 — Trang Cửa Hàng Có Bộ Lọc & Trang Chi Tiết Sản Phẩm
```text
Tiếp tục đối chiếu `DESIGN_SPEC.md` cùng 2 ảnh `mockups/02-cua-hang-san-pham.jpg` và `mockups/04-chi-tiet-san-pham.jpg`.
Hãy xây dựng hoàn chỉnh:
1. Trang Cửa hàng (`/san-pham`) với Banner Hoa Tulip Len, thanh công cụ Grid/List + Sắp xếp, lưới sản phẩm 3 cột bên trái và Sidebar bộ lọc bên phải hoạt động thật (Danh mục, Chấm màu len, Kích cỡ, Khoảng giá VNĐ, Dịp tặng quà; có Drawer lọc trên mobile và Quick View modal).
2. Trang Chi tiết sản phẩm (`/san-pham/[slug]`) hỗ trợ chọn màu len, chọn quy cách đóng gói/khoen móc cộng giá tự động, ô nhập lời chúc viết thiệp tay miễn phí lưu vào giỏ hàng, Tabs hướng dẫn vệ sinh đồ len và mục Sản phẩm thường mua kèm.
```

### Bước 3 — Giỏ Hàng, Thanh Toán Chuẩn Việt Nam, Blog Góc Đan Móc & Đặt Mẫu Riêng
```text
Tiếp tục đối chiếu `DESIGN_SPEC.md` và ảnh `mockups/03-goc-dan-moc-blog.jpg`.
Hãy hoàn thiện các trang còn lại:
1. Trang Giỏ hàng (`/gio-hang`) và Thanh toán (`/thanh-toan`) chuẩn người dùng Việt Nam (mã giảm giá `MOI10`/`FREESHIP`, miễn phí ship đơn từ 299.000₫, chọn Tỉnh/Thành - Quận/Huyện - Phường/Xã, giao tiêu chuẩn hoặc hỏa tốc 2h, thanh toán COD / VietQR / MoMo, trang xác nhận đơn hàng).
2. Trang Blog Góc Đan Móc (`/goc-dan-moc` và `/goc-dan-moc/[slug]`) đúng bố cục 2 cột + Sidebar lọc theo chuyên mục/từ khóa.
3. Trang Đặt móc theo yêu cầu (`/dat-theo-yeu-cau`) và Liên hệ (`/lien-he`).
Cuối cùng hãy kiểm tra toàn bộ liên kết, responsive trên mobile và chạy `npm run build` đảm bảo không có bất kỳ lỗi nào.
```
