# DecoreX — Tiệm Hoa Len Thủ Công

Website bán hoa len handmade, móc khóa len, thú len và bó hoa tự thiết kế bằng Next.js 15, React 19 và TypeScript.

## Tính năng

- 240 sản phẩm và 2.807 phân loại từ dữ liệu gốc của cửa hàng.
- Tự phối bó hoa, xem trước ảnh và thêm cấu hình bó vào giỏ.
- Đăng nhập bằng email hoặc số điện thoại; email và số điện thoại được chuẩn hóa và ràng buộc duy nhất trong cơ sở dữ liệu.
- Quản trị đơn hàng, doanh thu, lượt xem và số trình duyệt ghé thăm tại `/admin`.
- Đặt hàng bằng tiền mặt khi nhận (COD), chuyển khoản VietQR hoặc cọc 30% qua VietQR cho bó đặt làm/tự mix.
- Máy chủ tự tính lại giá, ưu đãi, phí giao hàng và tiền cọc trước khi ghi đơn. Khóa idempotency ngăn đơn bị tạo trùng khi gửi lại sau lỗi mạng.

## Chạy trên máy

```bash
npm install
npm run dev
```

Mở `http://localhost:3000`. Tệp `.env.local` chứa hash mật khẩu quản trị và khóa phiên, đã được `.gitignore` bỏ qua. Không đưa tệp này lên GitHub.

Tài khoản quản trị đăng nhập bằng số điện thoại đã cấu hình và mật khẩu ban đầu mà chủ shop cung cấp. Tài khoản này chỉ được khởi tạo từ biến môi trường ở phía máy chủ; không có nút đăng nhập nhanh hay tài khoản mẫu trên trang.

## Cấu hình cơ sở dữ liệu dùng chung

Kho JSON cục bộ chỉ dành cho phát triển trên một máy. Khi chạy ở Vercel hoặc môi trường production, API từ chối dùng ổ đĩa tạm và yêu cầu Supabase để dữ liệu tài khoản, lượt xem và đơn hàng tồn tại lâu dài, dùng chung giữa các máy chủ.

1. Tạo dự án Supabase và chạy [`supabase/schema.sql`](supabase/schema.sql) trong SQL Editor.
2. Thêm các biến trong [`.env.example`](.env.example) vào Vercel Project Settings. `SUPABASE_SECRET_KEY` chỉ được lưu ở môi trường server; không đặt tiền tố `NEXT_PUBLIC_`.
3. Đặt các biến mật khẩu quản trị đã băm và `DECOREX_SESSION_SECRET` trong Vercel. Không dùng mật khẩu gốc làm biến môi trường.
4. Chỉ triển khai production sau khi đã cấu hình đủ database và secrets; API sẽ đóng an toàn nếu cấu hình production còn thiếu.

Vercel Functions xử lý API theo yêu cầu và Supabase dùng ràng buộc unique cùng lệnh ghi nguyên tử cho đơn hàng. Khóa chống gửi trùng dùng chung với toàn bộ máy chủ. Hiệu năng thực tế vẫn tùy gói dịch vụ, giới hạn database, lưu lượng và kiểm thử tải; không có cấu hình nào bảo đảm tải vô hạn.

## Thanh toán

VietQR hiện là mã nhận tiền cố định trong ảnh shop gửi. Khách tự nhập số tiền và nội dung `DECOREX + mã đơn`; shop kiểm tra giao dịch và xác nhận thủ công trong `/admin`. Đơn bó tự mix yêu cầu cọc 30% giá trị phần hoa; phí giao hàng và phần còn lại thu khi nhận. Đơn thường hỗ trợ tiền mặt khi nhận hoặc chuyển khoản toàn bộ.

Luồng này chưa có cổng thanh toán tự động, webhook đối soát ngân hàng hay tự xác nhận giao dịch. Muốn tự động xác nhận cần tài khoản/API của nhà cung cấp thanh toán và cấu hình riêng.

## Tạo liên kết chia sẻ

Sau khi đã tạo dự án Supabase, kết nối repository với Vercel, cấu hình biến môi trường production rồi triển khai bằng Vercel. URL `*.vercel.app` do Vercel cấp có thể mở từ điện thoại và máy tính. Repo hiện chưa được kết nối với tài khoản Vercel/Supabase nên chưa có URL production.
