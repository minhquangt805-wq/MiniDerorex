# Bật tự đồng bộ chuyển khoản

Ứng dụng nhận giao dịch ngân hàng qua SePay webhook đã ký HMAC-SHA256. Không dùng trang khách tự bấm “đã chuyển” để xác nhận tiền.

## Cần cấu hình trước khi bật trên production

1. Chạy các migration thanh toán còn thiếu theo thứ tự `20261214_checkout_payment_amount.sql`, `20261215_sepay_automatic_payment.sql`, `20261220_sepay_payment_reconciliation.sql` trên Supabase.
2. Trong Netlify, đặt hai biến môi trường server-only:
   - `SEPAY_WEBHOOK_SECRET`: cùng secret HMAC đã chọn trong cấu hình webhook SePay.
   - `SEPAY_BANK_ACCOUNT_NUMBER`: `10005480549`, tài khoản TPBank đã kết nối SePay.
3. Trong SePay, tạo webhook chỉ cho tài khoản TPBank `10005480549`, trỏ tới `https://admirable-lollipop-0f6323.netlify.app/api/webhooks/sepay`. Chọn tiền vào, JSON, HMAC-SHA256, bật gửi lại khi lỗi và dùng để xác thực thanh toán.
4. Web tạo VietQR động cho từng đơn, mã hóa sẵn ngân hàng TPBank, tài khoản, số tiền cần chuyển và nội dung `DECOREX DX-xxxxxxx-ABCD`. Ảnh QR tĩnh cùng tài khoản là phương án dự phòng, khi quét ảnh này khách cần tự điền số tiền và nội dung. Ảnh dự phòng ở `public/images/payment/vietqr-receiver.png` phải được tạo lại nếu đổi tài khoản nhận tiền.
5. Gửi giao dịch nhỏ thật để kiểm tra: giao dịch đủ nội dung sẽ tự cộng tiền; chuyển thiếu thành “đã nhận một phần”; giao dịch lặp không bị cộng hai lần. Giao dịch không khớp mã đơn được lưu vào nhật ký với trạng thái chưa khớp, không tự đánh dấu đơn đã thanh toán.

Webhook kiểm tra HMAC trên raw request body, giới hạn thời gian chữ ký 5 phút, xác nhận đúng tài khoản nhận và ghi giao dịch bằng khóa duy nhất. Các khoản nhận được cộng trong transaction DB để tránh mất cập nhật khi hai giao dịch tới đồng thời.

Tiền đến sau khi đơn đã hủy hoặc vào đơn thu tiền khi giao được lưu để đối soát thủ công. Trạng thái các đơn đó giữ nguyên. Các giao dịch có mã đơn mâu thuẫn cũng vào nhật ký chưa khớp.
 
