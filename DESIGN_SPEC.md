# ĐẶC TẢ THIẾT KẾ UI/UX (DESIGN SPECIFICATION)
## Dự án: Website Bán Hoa Len & Đồ Thủ Công Móc Len Handmade (Thị trường Việt Nam)

> **Mục đích tài liệu:** Tài liệu này quy định chi tiết toàn bộ hệ thống màu sắc, typography Tiếng Việt, cấu trúc bố cục, hành vi tương tác và ràng buộc nội dung để Coding Agent (OpenAI Codex) xây dựng giao diện chính xác 100% theo bản thiết kế mẫu.

---

## 1. ĐỊNH HƯỚNG THƯƠNG HIỆU & RÀNG BUỘC SẢN PHẨM (BẮT BUỘC TUÂN THỦ)

### 1.1. Tinh thần thiết kế (Visual Direction)
- **Phong cách chủ đạo:** **Trắng kem – Nâu be mộc mạc, thanh lịch kiểu thủ công cao cấp** (Artisanal Warm Cream & Rustic Beige Editorial).
- **Nguồn cảm hứng bố cục:** Kế thừa bố cục thoáng đãng, sang trọng, nhiều khoảng thở (whitespace) từ thiết kế *Venstore* (ảnh mẫu giao diện gốc), nhưng chuyển đổi hoàn toàn từ "hoa tươi tone lạnh" sang **"hoa len & đồ đan móc thủ công tone ấm áp, gần gũi với khách hàng Việt Nam"**.
- **Tên thương hiệu mặc định (có thể đổi dễ dàng qua biến cấu hình `SITE_CONFIG`):** `Tiệm Len Mộc` (Slogan: *Đan từng mũi nhỏ, gói trọn thương yêu*).

### 1.2. Ràng buộc danh mục sản phẩm (CRITICAL RULE)
Website tập trung vào **hoa len handmade, móc khóa len và đồ quà tặng/trang trí đan móc bằng len**:
- **ĐƯỢC PHÉP CÓ (Core Products):**
  1. **Bó hoa len thành phẩm:** Bó hoa tulip len, hoa hồng len, hướng dương len, cẩm tú cầu len, linh lan, lưu ly... gói giấy kraft/giấy lụa mộc mạc.
  2. **Hoa lẻ & Chậu hoa len để bàn:** Cành hoa len lẻ tự phối, chậu hoa len mini để bàn học/bàn làm việc, giỏ hoa len trang trí phòng.
  3. **Móc khóa len handmade:** Móc khóa thú bông mini (thỏ, gấu, bạch tuộc, vịt, mèo...), móc khóa hoa cúc/tulip mini, móc khóa trái cây/đồ ăn dễ thương bằng len treo balo/chìa khóa xe.
  4. **Thú bông len (Amigurumi) & Đồ trang trí len:** Gấu bông/thỏ bông móc len, dây treo xe hơi bằng len, cây cảnh mini bằng len.
  5. **Set hộp quà tặng bằng len:** Hộp quà kết hợp hoa len + thú len/móc khóa + đèn đom đóm + thiệp viết tay cho dịp Sinh nhật, Tốt nghiệp, 8/3, 20/10, Valentine.
- **TUYỆT ĐỐI KHÔNG ĐƯỢC CÓ (Forbidden Items):**
  - **KHÔNG** có mũ len (beanie/bucket hat), **KHÔNG** có túi xách/túi tote len, **KHÔNG** có kẹp tóc/băng đô len, **KHÔNG** có khăn quàng/áo len hay bất kỳ phụ kiện thời trang mặc người nào trong toàn bộ dữ liệu mẫu, hình ảnh, danh mục, bộ lọc, bài blog hay gợi ý tìm kiếm.

---

## 2. HỆ THỐNG MÀU SẮC & DESIGN TOKENS (COLOR PALETTE)

Bảng màu loại bỏ hoàn toàn nền trắng xanh lạnh (`#FFFFFF` thuần hay xanh xám) và thay bằng hệ màu giấy kem, sợi cotton mộc và nâu gỗ ấm:

| Vai trò | Tên Token | Mã Hex | Mô tả sử dụng |
| :--- | :--- | :--- | :--- |
| **Nền chính (Page BG)** | `--bg-canvas` | `#FAF7F2` | Nền trắng kem ngà ấm áp toàn trang |
| **Nền phụ / Card sản phẩm** | `--bg-surface` | `#F4EFE6` | Nền thẻ ảnh sản phẩm, khung banner, ô sidebar nhẹ |
| **Nền điểm nhấn màu nước** | `--bg-oatmeal` | `#EDE5DA` | Nền phần "Chuyện của tiệm len" (vệt cọ màu nước be ấm), dải cam kết |
| **Nền thẻ nổi / Modal** | `--bg-elevated` | `#FFFDF9` | Nền dropdown, popup giỏ hàng, thẻ đánh giá, khung input |
| **Viền mảnh (Border)** | `--border-subtle` | `#E4DACE` | Đường kẻ chia sidebar, viền ô lọc, viền card mỏng `1px` |
| **Viền đậm khi focus** | `--border-strong` | `#C7B6A2` | Viền input khi đang nhập, viền swatch màu đang chọn |
| **Chữ tiêu đề chính** | `--text-primary` | `#2C241E` | Nâu Espresso đậm — tạo độ tương phản cao (AAA) nhưng êm mắt hơn `#000` |
| **Chữ nội dung (Body)** | `--text-secondary` | `#5C4F44` | Nâu xám ấm cho đoạn văn mô tả, bài blog |
| **Chữ phụ / Placeholder** | `--text-muted` | `#8C7D70` | Ngày đăng, giá gạch ngang, số lượng kết quả lọc |
| **Nút CTA chính** | `--btn-primary-bg` | `#2C241E` | Nút `Khám phá ngay`, `Mua ngay`, `Thêm vào giỏ` (chữ `#FAF7F2`) |
| **Nút CTA chính Hover** | `--btn-primary-hover` | `#46382E` | Hiệu ứng hover ấm hơn |
| **Màu nhấn chủ đạo** | `--accent-terracotta` | `#B87D5B` | Màu nâu cam đất nung — dùng cho badge `GIẢM GIÁ`, link active, sao đánh giá |
| **Màu nhấn phụ (Lá len)** | `--accent-sage` | `#7D8C75` | Xanh lá xô thơm trầm — dùng cho trạng thái `Còn hàng`, tag tự nhiên |
| **Badge Bán chạy (Hot)** | `--badge-hot` | `#6E5849` | Nâu cacao ấm cho nhãn `BÁN CHẠY` / `MỚI` |

### Khai báo CSS Variables mẫu (sẵn sàng đưa vào `globals.css`)
```css
:root {
  --bg-canvas: #FAF7F2;
  --bg-surface: #F4EFE6;
  --bg-oatmeal: #EDE5DA;
  --bg-elevated: #FFFDF9;
  --border-subtle: #E4DACE;
  --border-strong: #C7B6A2;

  --text-primary: #2C241E;
  --text-secondary: #5C4F44;
  --text-muted: #8C7D70;

  --btn-primary-bg: #2C241E;
  --btn-primary-hover: #46382E;
  --accent-terracotta: #B87D5B;
  --accent-sage: #7D8C75;
  --badge-hot: #6E5849;

  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-pill: 9999px;

  --shadow-soft: 0 8px 24px rgba(44, 36, 30, 0.05);
  --shadow-hover: 0 14px 32px rgba(44, 36, 30, 0.09);
}
```

---

## 3. HỆ THỐNG TYPOGRAPHY CHUẨN DẤU TIẾNG VIỆT

Để giữ trọn vẹn vẻ thanh lịch cổ điển của bản mẫu *Venstore* mà **không bị lỗi dấu Tiếng Việt** (`ă, â, đ, ê, ô, ơ, ư` kèm dấu sắc/huyền/hỏi/ngã/nặng), bắt buộc nhúng Google Fonts với `subset=vietnamese`:

1. **Font Tiêu đề (Display & Editorial Serif):** `Cormorant Garamond` (weights: `500, 600, 700`, cả `italic`) hoặc `Playfair Display` (`600, 700`).
   - Dùng cho: Tiêu đề Hero (`Hoa Len Mộc Mạc`), tiêu đề từng Section (`Chuyện Của Tiệm Len ?`, `Sản Phẩm Bán Chạy`), tiêu đề Banner (`Bộ Sưu Tập Hoa Tulip Len`), tên sản phẩm lớn ở trang Chi tiết.
2. **Font Nội dung & Giao diện (UI & Body Sans-serif):** `Be Vietnam Pro` (weights: `400, 500, 600`) hoặc `Plus Jakarta Sans`.
   - Dùng cho: Menu điều hướng, tên sản phẩm trong lưới, giá tiền VNĐ, bộ lọc sidebar, nút bấm, form thanh toán, nội dung bài viết.

### Quy chuẩn kích thước chữ (Type Scale - Desktop / Mobile)
- **Hero Eyebrow:** `12px–13px`, `Be Vietnam Pro`, viết hoa `UPPERCASE`, `letter-spacing: 0.2em`, màu `--text-secondary`.
- **Hero H1:** `56px` (Mobile: `36px`), `Cormorant Garamond`, `font-weight: 700`, `line-height: 1.15`.
- **Section H2:** `38px` (Mobile: `28px`), `Cormorant Garamond`, `font-weight: 600`, `line-height: 1.2`.
- **Banner Title:** `40px` (Mobile: `28px`), `Cormorant Garamond`, `font-weight: 700`.
- **Card Product Title:** `15px`, `Be Vietnam Pro`, `font-weight: 500`, cắt gọn tối đa 2 dòng (`line-clamp-2`).
- **Giá tiền VNĐ:** `16px` (Card) / `26px` (Chi tiết), `Be Vietnam Pro`, `font-weight: 600`, định dạng chuẩn Việt Nam có dấu chấm phân tách hàng nghìn và ký hiệu `₫` hoặc `đ` (ví dụ: `185.000₫` — viết hàm `formatVND(price)` dùng chung toàn dự án).

---

## 4. CẤU TRÚC KHOẢNG CÁCH, GRID & COMPONENT DÙNG CHUNG

- **Container chính:** `max-width: 1240px`, căn giữa, padding ngang `24px` (Desktop) / `16px` (Mobile).
- **Khoảng cách giữa các Section lớn:** `88px` (Desktop) / `56px` (Mobile).
- **Bo góc (Border Radius):** Tinh tế, vừa phải — không vuông sắc lạnh nhưng cũng không tròn xoe kiểu hoạt hình:
  - Nút bấm chuẩn Venstore: `border-radius: 4px` hoặc `6px`, padding `12px 28px`, chữ `13px–14px` rõ nét.
  - Card sản phẩm & ảnh blog: `border-radius: 8px` đến `10px`.

### 4.1. Header & Thanh điều hướng (2 kiểu hiển thị mượt mà)
- **Top Announcement Bar (cao `36px`, nền `#EDE5DA`, chữ `12px`):**
  - Trái: `Hotline / Zalo đặt mẫu riêng: 0938.xxx.xxx`
  - Giữa: `Miễn phí thiệp viết tay cho mọi đơn • Freeship đơn từ 299.000₫`
  - Phải: `Giao hàng toàn quốc`
- **Main Navbar (cao `80px`, sticky khi cuộn có `backdrop-filter: blur(10px)` với nền `rgba(250, 247, 242, 0.92)`):**
  - Trên **Trang chủ**, có thể đặt Logo `Tiệm Len Mộc` (kèm icon bông hoa sợi len nét mảnh) ở chính giữa hoặc bên trái đồng bộ:
    - Menu chính: `Trang chủ` | `Sản phẩm ▾` (Mega dropdown hoặc menu con: *Bó hoa len*, *Hoa lẻ & Chậu để bàn*, *Móc khóa len*, *Thú bông Amigurumi*, *Set hộp quà*) | `Đặt mẫu riêng` | `Câu chuyện` | `Góc đan móc` | `Liên hệ`.
  - Cụm icon bên phải:
    - Nút **Tìm kiếm** (mở thanh search tức thì có gợi ý từ khóa hot: *Hoa tulip len, Móc khóa thỏ, Hoa hướng dương tốt nghiệp, Set quà 20/10*).
    - Nút **Yêu thích** (lưu sản phẩm vào `localStorage`).
    - Nút **Giỏ hàng** kèm badge số lượng tròn màu `--text-primary` — bấm vào mở **Slide-over Mini Cart Drawer** bên phải mà không làm gián đoạn trải nghiệm mua sắm.
  - Trên **Mobile (`< 768px`)**: Thu gọn thành nút Hamburger bên trái, Logo ở giữa, icon Tìm kiếm + Giỏ hàng bên phải.

### 4.2. Footer chuẩn Thương mại điện tử Việt Nam
Nền màu be ấm `#EFE8DD` viền trên `#E4DACE`, chia 4 cột:
1. **Về Tiệm Len Mộc:** Logo, mô tả ngắn về xưởng thủ công đan móc tay tại Việt Nam, liên kết mạng xã hội (Facebook, Instagram, TikTok, Shopee, Zalo).
2. **Danh mục sản phẩm:** Bó hoa len thành phẩm, Hoa lẻ & Chậu để bàn, Móc khóa len mini, Thú bông Amigurumi, Set quà tặng dịp lễ.
3. **Hỗ trợ khách hàng:** Hướng dẫn đặt hàng & phối màu, Cách vệ sinh & bảo quản đồ len, Chính sách giao hàng & kiểm hàng, Chính sách đổi trả.
4. **Liên hệ & Thanh toán:** Địa chỉ xưởng, Hotline/Zalo, Giờ mở cửa (`8:30 – 21:30`), các biểu tượng phương thức thanh toán phổ biến tại VN (`COD Nhận hàng trả tiền`, `Chuyển khoản VietQR`, `Ví MoMo`).

---

## 5. ĐẶC TẢ CHI TIẾT TỪNG TRANG (PAGE-BY-PAGE WIREFRAME & SPECS)

### TRANG 1: TRANG CHỦ (`/` — Redesign từ ảnh Venstore 1 + tối ưu bán hàng)
*(Tham khảo trực quan file ảnh: `mockups/01-trang-chu-hoa-len.jpg`)*

1. **Hero Section (Tái hiện bố cục ảnh mẫu Venstore 1 bằng chất liệu Hoa Len):**
   - Chiều cao tối thiểu `620px` (Desktop), nền `#FAF7F2`.
   - Hai bên mép trái & phải bố trí hình ảnh nghệ thuật chụp từ trên xuống (flatlay) các đóa **hoa len đan móc thủ công** (hoa hồng len, tulip len, cúc len tone kem - hồng đất - be cùng cuộn len và kim móc gỗ; trên mobile thu gọn khéo léo lên góc trên/dưới để không đè chữ).
   - Khối nội dung căn giữa hoàn hảo:
     - Eyebrow: `BỘ SƯU TẬP THỦ CÔNG MỚI`
     - Tiêu đề H1 (`Cormorant Garamond`): `Hoa Len Mộc Mạc`
     - Mô tả ngắn: `Từng cánh hoa len, chiếc móc khóa nhỏ và món quà kỷ niệm được đan móc tỉ mỉ bằng đôi tay người thợ Việt — giữ trọn vẻ đẹp dịu dàng theo năm tháng.`
     - Đường hoa văn mảnh trang trí ở giữa (SVG line ornament tinh tế).
     - Nút chính: `Khám phá ngay` (dẫn tới `/san-pham`) + link phụ gạch chân mảnh `Đặt phối màu riêng →`.
   - Phía đáy Hero có đường cắt lượn sóng chất liệu giấy xé / vệt cọ màu nước mềm mại nối sang phần Câu chuyện.

2. **Section "Chuyện Của Tiệm Len ?" (Tái hiện mảng màu nước của Venstore 1 sang tone Be Yến Mạch):**
   - Thay vì mảng màu xanh lạnh của bản gốc, sử dụng nền vệt cọ/màu nước organic màu **Be Yến Mạch (`#EDE5DA`)**, có chữ chìm mờ (`watermark typography`) `tiệm len mộc` phía sau.
   - Góc trên trái của mảng màu nước đặt hình cụm hoa cúc len & móc khóa thỏ len nhỏ xinh.
   - Tiêu đề H2 căn giữa: `Chuyện Của Tiệm Len ?`
   - Đoạn văn kể chuyện ấm áp về hành trình từ những cuộn sợi Milk Cotton mềm mại, qua hàng trăm mũi móc tay tỉ mỉ để tạo nên những bó hoa không bao giờ tàn và những chiếc móc khóa mang theo kỷ niệm.
   - Chữ ký / Avatar người sáng lập ở dưới (`Minh Anh — Người giữ lửa tiệm len`).

3. **Thanh 4 Giá Trị Thủ Công (lấy cảm hứng dải icon từ ảnh mẫu thứ 5 nhưng phối màu kem nâu mộc):**
   - 4 cột ngang trên nền `#F4EFE6` bo góc nhẹ:
     1. `100% Đan Móc Bằng Tay` — Tỉ mỉ từng mũi sợi, không sản xuất công nghiệp.
     2. `Len Milk Cotton Mềm Mịn` — Bền màu, an toàn, ít xù lông, dễ vệ sinh.
     3. `Miễn Phí Thiệp Viết Tay` — Gói quà giấy Kraft chỉn chu, gửi gắm lời chúc riêng.
     4. `Giao Toàn Quốc & Hỏa Tốc` — Nhận ship hỏa tốc 2h nội thành & COD toàn quốc.

4. **Danh Mục Nổi Bật (4 Ô Hình Ảnh Trực Quan — Bento Grid):**
   - Ô 1 (Lớn): **Bó Hoa Len Thành Phẩm** (*Từ 145.000₫* — 18 mẫu)
   - Ô 2: **Móc Khóa Len Handmade** (*Từ 35.000₫* — 24 mẫu thú & hoa mini)
   - Ô 3: **Chậu Hoa Len Để Bàn** (*Từ 95.000₫* — Decor góc học tập, làm việc)
   - Ô 4: **Thú Bông & Set Hộp Quà** (*Từ 155.000₫* — Quà tốt nghiệp, sinh nhật, lễ)

5. **Sản Phẩm Được Yêu Thích Nhất (Tabs lọc tức thì không tải lại trang):**
   - Tabs: `Tất cả` | `Bó hoa len` | `Móc khóa len` | `Hoa để bàn` | `Set quà tặng`.
   - Lưới 4 cột (Desktop) / 2 cột (Mobile) hiển thị 8 sản phẩm nổi bật kèm nút `Thêm nhanh vào giỏ` khi di chuột qua ảnh.

6. **Banner Đặt Làm Theo Yêu Cầu (Custom Crochet Order CTA):**
   - Khối 2 cột nền `#EDE5DA`: Cho phép khách muốn đổi màu giấy gói, phối số lượng bông theo con số kỷ niệm (1 bông, 3 bông, 5 bông, 11 bông...) hoặc đặt móc khóa len đồng phục nhóm/lớp chuyển thẳng tới trang `/dat-theo-yeu-cau`.

7. **Cảm Nhận Khách Hàng Việt & Góc Đan Móc (3 bài viết mới nhất):**
   - 3 thẻ đánh giá thực tế của khách mua hoa tốt nghiệp, mua móc khóa đôi, mua chậu hoa để bàn.
   - 3 bài viết chia sẻ mẹo bảo quản đồ len & ý nghĩa các loài hoa len.

---

### TRANG 2: TRANG CỬA HÀNG & BỘ LỌC (`/san-pham` — Redesign từ ảnh Venstore 3)
*(Tham khảo trực quan file ảnh: `mockups/02-cua-hang-san-pham.jpg`)*

1. **Collection Promo Banner đầu trang:**
   - Khung chữ nhật ngang nền `#F4EFE6`, chiều cao `260px`–`300px`.
   - Bên trái: Tiêu đề `Bộ Sưu Tập Hoa Tulip Len`, phụ đề `ƯU ĐÃI ĐẾN 20% MÙA LỄ & TỐT NGHIỆP`, nút đen nâu `Mua ngay`.
   - Bên phải: Hình ảnh bó hoa tulip len nhiều màu pastel ấm gói giấy mộc kèm nơ dây gai.

2. **Thanh Công Cụ Điều Khiển (Toolbar):**
   - Trái: Nút bật/tắt bộ lọc (trên mobile mở Drawer lọc), nút chuyển chế độ xem **Lưới 3 cột (Grid)** hoặc **Danh sách ngang (List)**, dòng trạng thái `Hiển thị 1–9 trong 16 sản phẩm`.
   - Phải: Chọn số sản phẩm hiển thị (`9` / `12` / `24`) và Dropdown sắp xếp (`Mặc định`, `Bán chạy nhất`, `Mới ra mắt`, `Giá: Thấp đến cao`, `Giá: Cao đến thấp`).
   - Có hàng **Filter Chips đang áp dụng** bên dưới kèm nút `Xóa tất cả bộ lọc` nếu người dùng đang lọc.

3. **Bố Cục 2 Cột Chuẩn Venstore (Trái 75%: Lưới 3x3 Sản Phẩm | Phải 25%: Sidebar Bộ Lọc):**
   - **Cột Trái — Product Card chuẩn:**
     - Khung ảnh tỉ lệ `4:5` nền kem `#F4EFE6`, góc trên phải gắn nhãn `BÁN CHẠY` (`#6E5849`) hoặc `GIẢM -15%` (`#B87D5B`).
     - Hover vào ảnh hiện thanh công cụ mượt mà: `Thêm vào giỏ` + `Xem nhanh (Quick View Modal)` + `Yêu thích`.
     - Dưới ảnh căn giữa (đúng chất Venstore): Tên sản phẩm Tiếng Việt rõ nghĩa, hàng 5 ngôi sao vàng nâu kèm số lượt đánh giá, Giá bán VNĐ in đậm (kèm giá gốc gạch ngang nếu đang giảm).
   - **Cột Phải — Sidebar Bộ Lọc hoạt động thật 100% bằng state/URL query:**
     1. **DANH MỤC SẢN PHẨM:** Danh sách có dấu `+` và số lượng sản phẩm từng mục (`Bó hoa len thành phẩm`, `Hoa lẻ & Chậu để bàn`, `Móc khóa len mini`, `Thú bông len Amigurumi`, `Set hộp quà tặng`).
     2. **MÀU LEN CHỦ ĐẠO:** Các ô tròn màu len thực tế có tooltip tên màu khi hover (`Trắng kem #F5EFE6`, `Hồng phấn đất #E2B4B1`, `Nâu be #C9B39B`, `Vàng bơ #F2D785`, `Xanh lá bơ #A7B99E`, `Đỏ rượu #9E3B3B`, `Tím khoai môn #C5B4D3`).
     3. **KÍCH CỠ / QUY CÁCH:** Checkbox kèm số lượng (`Mini / Móc khóa 5–8cm`, `Cỡ nhỏ / Để bàn 15–22cm`, `Bó vừa 30–38cm`, `Bó lớn cao cấp 45cm+`).
     4. **KHOẢNG GIÁ:** Thanh kéo khoảng giá (Range Slider) từ `30.000₫` đến `500.000₫` + các nút chọn nhanh (`Dưới 100k`, `100k – 250k`, `Trên 250k`) + nút đen nâu `Lọc giá`.
     5. **DỊP TẶNG QUÀ:** `Tốt nghiệp`, `Sinh nhật`, `Kỷ niệm & Hẹn hò`, `Ngày lễ 8/3 - 20/10`, `Tự thưởng / Decor bàn`.

---

### TRANG 3: TRANG CHI TIẾT SẢN PHẨM (`/san-pham/[slug]`)
*(Tham khảo trực quan file ảnh: `mockups/04-chi-tiet-san-pham.jpg`)*

1. **Breadcrumb:** `Trang chủ > Sản phẩm > [Tên danh mục] > [Tên sản phẩm]`.
2. **Khối Thông Tin Chính (2 Cột 50% – 50%):**
   - **Trái (Gallery ảnh):** Ảnh chính cỡ lớn vuông `1:1` có hiệu ứng zoom xem rõ từng mũi móc sợi len + 4 ảnh thumbnail bên dưới.
   - **Phải (Tùy chọn mua hàng đặc thù đồ len handmade):**
     - Nhãn trạng thái: `Móc tay thủ công • Có sẵn giao ngay` (hoặc `Đặt móc 1–2 ngày`).
     - Tên sản phẩm chữ Serif cỡ lớn + Sao đánh giá + Số sản phẩm đã bán (VD: `Đã bán 142`).
     - Giá bán VNĐ nổi bật + nhãn tiết kiệm.
     - **Tùy chọn 1 — Chọn phối màu len:** Các nút tròn màu len (đổi thông tin biến thể tương ứng).
     - **Tùy chọn 2 — Quy cách đóng gói / Khoen móc:**
       - Nếu là *Hoa len*: `Gói giấy Kraft mộc tiêu chuẩn (+0₫)` | `Nâng cấp túi kính trong + Đèn LED đom đóm (+25.000₫)` | `Hộp quà cứng cao cấp (+45.000₫)`.
       - Nếu là *Móc khóa len*: `Khoen tròn inox bền đẹp (+0₫)` | `Móc càng cua mạ vàng đồng (+5.000₫)` | `Gói hộp quà mini tặng bạn (+15.000₫)`.
     - **Tùy chọn 3 — Lời nhắn viết lên thiệp miễn phí (Textarea giới hạn 150 ký tự):** *"Nhập lời chúc để tụi mình viết tay lên thiệp giúp bạn nhé..."* (tính năng cực kỳ tăng tỷ lệ chốt đơn ở Việt Nam!).
     - Bộ tăng giảm số lượng `[- 1 +]`, nút lớn `Thêm vào giỏ hàng` và nút `Mua ngay`.
     - Khối cam kết nhỏ dưới nút mua: Kiểm hàng trước khi thanh toán • Bảo hành bung mối sợi miễn phí • Hỗ trợ giao gấp nội thành.
3. **Tabs Nội Dung Chi Tiết:** `Mô tả & Chất liệu` | `Hướng dẫn bảo quản đồ len` | `Đánh giá từ khách hàng (có lọc sao)`.
4. **Sản Phẩm Thường Mua Kèm (Cross-sell thông minh):** Ví dụ đang xem *Bó hoa len* thì gợi ý mua kèm *Móc khóa len mini* hoặc *Thú bông len nhỏ* gắn cùng bó hoa!

---

### TRANG 4: TRANG GÓC ĐAN MÓC / BLOG (`/goc-dan-moc` — Redesign từ ảnh Venstore 2)
*(Tham khảo trực quan file ảnh: `mockups/03-goc-dan-moc-blog.jpg`)*

1. **Banner đầu trang:** Đồng bộ phong cách với trang Cửa hàng, tiêu đề `Góc Đan Móc & Cảm Hứng Thủ Công`.
2. **Thanh tìm kiếm bài viết & Breadcrumb:** Ô `Nhập từ khóa bài viết...` bên trái, `Trang chủ > Góc đan móc` bên phải.
3. **Bố cục 2 cột chuẩn ảnh Venstore 2:**
   - **Cột Trái (Danh sách bài viết ngang):** Mỗi bài gồm ảnh thumbnail tỉ lệ `4:3` bên trái + cột chữ bên phải (Tiêu đề Serif, ngày đăng `24 Tháng 11, 2026`, tác giả `Tiệm Len Mộc`, đoạn trích ngắn 2–3 dòng, nút gạch chân `Đọc tiếp`). Bấm vào mở trang đọc bài chi tiết `/goc-dan-moc/[slug]` có gợi ý sản phẩm liên quan ngay cuối bài.
   - **Cột Phải (Sidebar đóng khung viền mảnh `#E4DACE`):**
     - `CHUYÊN MỤC`: Chăm sóc & Vệ sinh đồ len, Gợi ý chọn quà dịp lễ, Câu chuyện hậu trường đan móc, Ý nghĩa các loài hoa len.
     - `BÀI VIẾT MỚI NHẤT`: 4 bài kèm ảnh nhỏ.
     - `LƯU TRỮ`: Theo tháng/năm.
     - `TỪ KHÓA (TAGS)`: Các tag bấm lọc được (`Hoa Tulip Len`, `Móc Khóa Len`, `Quà Tốt Nghiệp`, `Amigurumi`, `Hoa Để Bàn`).

---

### TRANG 5 & 6: GIỎ HÀNG, THANH TOÁN VIỆT NAM (`/gio-hang`, `/thanh-toan`) & ĐẶT MẪU RIÊNG (`/dat-theo-yeu-cau`)

1. **Giỏ Hàng & Mini Cart Drawer:**
   - Hiển thị ảnh, tên, màu len đã chọn, quy cách gói, nội dung thiệp viết tay (nếu có), giá đơn vị, chỉnh số lượng, xóa món.
   - Thanh tiến trình khuyến khích mua thêm: *"Mua thêm **54.000₫** để được **Miễn phí vận chuyển toàn quốc**!"* (Mốc freeship `299.000₫`).
   - Ô nhập mã ưu đãi hoạt động thật với mã mẫu: `MOI10` (giảm 10%), `FREESHIP` (miễn phí ship).

2. **Trang Thanh Toán Chuẩn Hành Vi Người Dùng Việt Nam (`/thanh-toan`):**
   - **Thông tin người nhận:** Họ và tên, Số điện thoại Việt Nam (kiểm tra hợp lệ 10 số bắt đầu bằng `0`), Email (tùy chọn).
   - **Địa chỉ giao hàng:** Chọn Tỉnh/Thành phố, Quận/Huyện, Phường/Xã + Số nhà, tên đường.
   - **Tùy chọn giao quà:** Checkbox *"Đây là quà gửi tặng trực tiếp cho người nhận (ẩn giá trên phiếu giao hàng)"* + Chọn ngày mong muốn nhận hàng.
   - **Phương thức vận chuyển:**
     - Giao tiêu chuẩn toàn quốc (2–4 ngày): `25.000₫` (Miễn phí khi đơn `>= 299.000₫`).
     - Giao hỏa tốc nội thành 2h: `45.000₫`.
   - **Phương thức thanh toán:**
     - `Thanh toán khi nhận hàng (COD)` — Được kiểm tra hàng trước khi thanh toán.
     - `Chuyển khoản ngân hàng (Quét mã VietQR tự động điền nội dung)` — Hiển thị khung mô phỏng mã QR trực quan khi chọn.
     - `Ví điện tử MoMo`.
   - Đặt hàng thành công chuyển sang màn hình **Xác nhận đơn hàng** có mã đơn (VD: `#TLM-84920`), tóm tắt đơn và lưu lịch sử đơn vào `localStorage`.

3. **Trang Đặt Móc Theo Yêu Cầu (`/dat-theo-yeu-cau`):**
   - Form thân thiện cho khách đặt phối bó hoa riêng hoặc đặt móc khóa số lượng lớn: Chọn loại sản phẩm (Bó hoa phối riêng / Móc khóa theo mẫu / Set quà sự kiện), ngân sách dự kiến, màu sắc mong muốn, ngày cần nhận, mô tả chi tiết, số điện thoại/Zalo liên hệ.

---

## 6. YÊU CẦU KỸ THUẬT & CHẤT LƯỢNG CODE DÀNH CHO CODEX

1. **Responsive hoàn hảo:** Mượt mà trên Mobile (`375px`), Tablet (`768px`) và Desktop (`1280px+`). Trên Mobile, sidebar bộ lọc của trang Cửa hàng phải chuyển thành **Slide-up / Slide-over Filter Drawer** gọn gàng thay vì đẩy lưới sản phẩm xuống sâu.
2. **Trải nghiệm tương tác thật (Zero Dead Buttons):**
   - Mọi nút bấm, bộ lọc danh mục/màu sắc/kích cỡ/khoảng giá, thanh tìm kiếm, sắp xếp, giỏ hàng, mã giảm giá, form đặt hàng và lưu yêu thích đều phải hoạt động mượt mà với state quản lý tập trung (`Context` + `localStorage` persistence).
3. **Hình ảnh sản phẩm:**
   - Ưu tiên cấu trúc dữ liệu ảnh dễ thay thế trong một file duy nhất (`src/data/products.ts` hoặc `SEED_DATA.json`), kèm ảnh minh họa chất lượng cao đúng chủ đề hoa đan móc/len sợi thủ công ấm áp và fallback SVG/placeholder màu kem nghệ thuật nếu offline.
4. **Hiệu ứng chuyển động tinh tế:** Hover nâng thẻ nhẹ (`translateY(-3px)`), chuyển ảnh mượt `300ms ease`, tuyệt đối không dùng hiệu ứng nhấp nháy rối mắt làm mất chất mộc mạc thanh lịch.
