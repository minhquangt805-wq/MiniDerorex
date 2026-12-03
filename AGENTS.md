# AGENTS.md — Hướng dẫn dành cho OpenAI Codex

Khi làm việc trong thư mục này, bạn đang xây dựng **Website Thương Mại Điện Tử Bán Hoa Len & Đồ Đan Móc Handmade (Tiếng Việt 100%)** hướng tới khách hàng tại Việt Nam.

## Tài liệu bắt buộc đọc trước khi viết code
1. `DESIGN_SPEC.md`: Quy chuẩn toàn bộ bảng màu (Trắng kem `#FAF7F2` – Nâu be mộc `#EDE5DA` – Nâu Espresso `#2C241E` – Đất nung `#B87D5B`), font chữ hỗ trợ Tiếng Việt (`Cormorant Garamond` + `Be Vietnam Pro`), bố cục từng trang và hành vi tương tác.
2. `SEED_DATA.json`: Dữ liệu gốc Tiếng Việt gồm 5 danh mục, 8 mã màu len, 12 sản phẩm thực tế, 4 bài viết Góc đan móc và đánh giá khách hàng.
3. `mockups/`: 4 file ảnh thiết kế giao diện chuẩn để đối chiếu trực quan:
   - `mockups/01-trang-chu-hoa-len.jpg` (Trang chủ)
   - `mockups/02-cua-hang-san-pham.jpg` (Trang cửa hàng & Sidebar bộ lọc)
   - `mockups/03-goc-dan-moc-blog.jpg` (Trang Blog Góc đan móc)
   - `mockups/04-chi-tiet-san-pham.jpg` (Trang chi tiết sản phẩm)

## Quy tắc bất khả xâm phạm (Strict Guardrails)
- **Ngôn ngữ hiển thị:** 100% Tiếng Việt tự nhiên, gần gũi, thanh lịch. Không để sót chữ tiếng Anh như `Shop now`, `Read more`, `Add to cart`, `Default sorting`, hay đoạn văn giả `Lorem ipsum`.
- **Phạm vi sản phẩm:** Shop **CHỈ** bán hoa len bó sẵn, hoa len lẻ/chậu hoa len để bàn, móc khóa len handmade (thú mini, hoa mini, trái cây len), thú bông len Amigurumi và set hộp quà tặng bằng len. **TUYỆT ĐỐI KHÔNG** tạo bất kỳ sản phẩm, danh mục, ảnh hay từ khóa nào liên quan đến *mũ len, túi xách len, khăn choàng, áo len, kẹp tóc, băng đô hay phụ kiện thời trang*.
- **Tiền tệ & Thanh toán:** Hiển thị giá bằng VNĐ định dạng dấu chấm phân cách hàng nghìn (ví dụ `185.000₫`). Hỗ trợ đầy đủ luồng mua hàng Việt Nam: ghi lời chúc viết thiệp miễn phí, chọn quy cách gói quà, miễn phí ship từ `299.000₫`, địa chỉ Tỉnh/Thành – Quận/Huyện – Phường/Xã, thanh toán COD / Chuyển khoản VietQR / Ví MoMo.
- **Hoàn thiện & Kiểm tra:** Không để bất kỳ nút bấm hay bộ lọc nào "chết" (unwired). Luôn chạy `npm run build` để đảm bảo không còn lỗi TypeScript hay lỗi build trước khi kết thúc nhiệm vụ.
