# DecoreX — Hệ Thống Thiết Kế Liquid-Glass Editorial (`DESIGN_SYSTEM.md`)

Tài liệu chuẩn hóa 100% ngôn ngữ thị giác cho toàn bộ website **DecoreX** dựa trên 4 bản thiết kế gốc tại `_design-refs/`:
- `_design-refs/01-tu-mix-bo-hoa.jpg` — Xưởng Tự mix bó hoa (`/tu-mix-hoa`, `/dat-theo-yeu-cau`)
- `_design-refs/02-dang-nhap.jpg` — Đăng nhập & Tạo tài khoản (`/dang-nhap`)
- `_design-refs/03-gio-hang.jpg` — Giỏ hàng (`/gio-hang`)
- `_design-refs/04-dat-hang.jpg` — Đặt hàng & Thanh toán (`/thanh-toan`)

---

## 1. Bảng Màu Khóa Cứng (Locked Color Tokens)

| Token CSS | Mã màu | Vai trò |
| :--- | :--- | :--- |
| `--color-plum` | `#5C164E` | Màu thương hiệu chủ đạo: tiêu đề serif, chữ chính, nút CTA chính, gạch chân menu đang chọn |
| `--color-plum-hover` | `#440F3A` | Trạng thái hover / active của nút CTA chính |
| `--color-plum-ink` | `#3F0E35` | Chữ đậm nhấn mạnh độ tương phản cao trên bề mặt kính mờ |
| `--color-plum-muted` | `#6E3862` | Chữ phụ, mô tả ngắn, nhãn hướng dẫn (tương phản >= 4.5:1 trên nền kính sáng) |
| `--color-gold-brush` | `#DFAA3B` | Nét cọ / sợi chỉ vàng uốn lượn dưới tiêu đề lớn & viền vòng chọn mẫu hoa |
| `--glass-bg` | `rgba(255, 255, 255, 0.25)` | Nền kính mờ chuẩn trên mọi thẻ sản phẩm, bảng lọc, biểu mẫu, hộp thoại |
| `--glass-border` | `rgba(255, 255, 255, 0.55)` | Viền kính bắt sáng mảnh `1px` |
| `--glass-shadow` | `0 8px 32px rgba(92, 22, 78, 0.12)` | Đổ bóng tím mận mềm dịu xuống nền gỗ & khăn linen |

---

## 2. Hệ Thống Typography Tiếng Việt

- **Tiêu đề lớn & tên thương hiệu (`--font-display`)**: **Playfair Display** (`subsets: ["latin", "vietnamese"]`, weights `500`, `600`, `700`, normal & italic). Mọi tiêu đề trang/mục chính đều dùng kiểu chữ nghiêng (`italic font-bold text-[#5C164E]`) kèm nét cọ vàng mảnh `<GoldenBrushFlourish />` bên dưới.
- **Nội dung, nhãn & giá bán (`--font-body`)**: **Lora** (`subsets: ["latin", "vietnamese"]`, weights `400`, `500`, `600`, `700`, normal & italic).

---

## 3. Vật Liệu Kính Mờ & Lớp Ảnh Nền Cố Định Toàn Web

### Lớp nền toàn màn hình cố định (`GlobalScenicBackdrop`)
- Toàn bộ ứng dụng **xóa hoàn toàn nền màu kem đặc `#FAF6F2` và thẻ nền trắng/tím đặc**.
- Một lớp nền cố định `fixed inset-0 -z-10 bg-cover bg-center` bao phủ toàn bộ viewport:
  - `/tu-mix-hoa`, `/dat-theo-yeu-cau`: `/images/scenic/bg-tu-mix-hoa.jpg`
  - `/dang-nhap`: `/images/scenic/bg-dang-nhap.jpg`
  - `/thanh-toan`: `/images/scenic/bg-dat-hang.jpg`
  - **Tất cả các trang còn lại** (`/`, `/san-pham`, `/san-pham/[slug]`, `/gio-hang`, `/cau-chuyen`, `/goc-dan-moc`, `/lien-he`, `/tai-khoan`, `/admin`): `/images/scenic/bg-gio-hang.jpg` (bàn gỗ sồi nắng chiều & khăn linen tím phấn ấm áp).

### Quy cách thẻ kính mờ chuẩn (`.glass-card` / `.liquid-glass-card`)
```css
background: rgba(255, 255, 255, 0.25);
backdrop-filter: blur(16px);
-webkit-backdrop-filter: blur(16px);
border-radius: 22px;
border: 1px solid rgba(255, 255, 255, 0.55);
box-shadow:
  0 8px 32px rgba(92, 22, 78, 0.12),
  inset 0 1px 1.5px rgba(255, 255, 255, 0.85),
  inset 0 -1px 1px rgba(255, 255, 255, 0.3);
```
- Luôn đi kèm ánh sáng phản quang nhẹ ở góc trên trái (specular corner glow) và fallback `@supports not (backdrop-filter: blur(16px))`.
- Hiệu ứng UX: `.glass-hover-lift` nâng nhẹ thẻ `-4px` khi di chuột; `:active { scale: 0.98 }`; thông báo `Toast` sử dụng thẻ kính mờ nổi góc dưới phải.

---

## 4. Kiến Trúc Layout & Responsive

- **Thanh điều hướng kính mờ (`Header.tsx`)**: Hiển thị đầy đủ thanh menu ngang bo tròn hình viên thuốc từ breakpoint **`md:` (`768px`)** trở lên (`Cửa hàng | Móc khóa | Hoa len | Đồ trang trí | Tự mix hoa | Về DecoreX`) cùng cụm icon mảnh bên phải (`Search`, `User`, `ShoppingBag`). Riêng `/dang-nhap` chỉ giữ logo `DecoreX` góc trên trái.
- **Trang Giỏ hàng (`/gio-hang`)**: Lưới 2 cột ngang hàng `grid-cols-1 md:grid-cols-[1.6fr_1fr] gap-6`.
- **Trang Tự mix bó hoa (`/tu-mix-hoa` & `/dat-theo-yeu-cau`)**:
  - Khóa gọn trong 1 màn hình desktop (`lg:h-screen lg:min-h-screen lg:overflow-hidden`), lưới 3 phần `lg:grid-cols-[270px_1fr_310px]`.
  - Bó hoa trung tâm cấu trúc **3 lớp PNG xếp chồng (`position: absolute`)**:
    1. `z-10`: Lớp lưng giấy gói (`wrap-*-back.png`).
    2. `z-20`: Các cành hoa len PNG xoay góc tự nhiên về điểm thắt nơ kèm `filter: drop-shadow(...)` đổ bóng lên nhau.
    3. `z-30`: Lớp vạt giấy gói trước & nơ lụa (`wrap-*-front.png`) đè lên cuống hoa.
  - Phóng lớn (`scale-125`), xoay nghiêng tự nhiên `-25deg` trên mặt bàn, thu gọn thanh công cụ thành 1 nút nhỏ góc dưới.
