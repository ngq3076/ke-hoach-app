# calendar: Lịch

## Mục đích
Xem lịch theo tuần và ngày, thêm sự kiện bằng tay.

## Màn hình
Lịch tuần và ngày, chi tiết buổi, thêm và sửa buổi; trên web chi tiết mở bên phải. Không có xem theo tháng.

## Dữ liệu
Không có bảng riêng. Đọc, ghi `events` qua `data`.

## Luật
- Sự kiện lặp theo tuần, tháng hoặc năm, có ngày bắt đầu và kết thúc.
- Với một buổi trong chuỗi: đổi giờ, phòng, ngày; cho nghỉ; thêm buổi bù. Các buổi khác giữ nguyên.
- Trùng giờ thì báo nhưng vẫn cho lưu.
- Buổi dạy ghi rõ đứng chính hay trợ giảng.
- Nhập thời khóa biểu từ ảnh là tiện ích riêng (đợt 2), không nằm ở đây.

## Kiểm thử
Tuần vắt qua hai tháng; hai buổi trùng giờ; nghỉ một buổi trong chuỗi lặp; giờ kết thúc sớm hơn giờ bắt đầu.

## Lịch sử
- 25/12/2026: tạo từ khung sườn đã duyệt.
- 29/12/2026: thêm A, B, C; vẽ bản chi tiết.
