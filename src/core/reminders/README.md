# reminders: lời nhắc

## Luật
- Đặt ngay trên điện thoại bằng Capacitor Local Notifications, nổ cả khi app đã đóng. Web đợt 1 không nổ nhắc.
- Mục thêm trên web phải nhắc được dù chưa mở app điện thoại. Cách làm và độ trễ: thử ở chặng 1.
- Nhắc tối "mai có gì": gộp lịch, bước chuẩn bị và việc của ngày mai; giờ đổi được, mặc định 21:00 (đề xuất).
- Web cho biết điện thoại đã nhận lời nhắc hay chưa (đề xuất).
- Trên thông báo: Xong, Hoãn 15 phút, Dời lịch.
- Bỏ lỡ thì tối đó app hỏi lại, không tự xóa việc.
- Android 13 trở lên phải xin quyền thông báo. Android 14 thường tắt sẵn quyền báo thức chính xác: xin bật, không được thì báo là nhắc có thể lệch giờ.
- Sửa hay xóa sự kiện, việc, mốc thì lời nhắc đổi theo (đề xuất).

## Màn hình
`Reminder.dc.html`, `Evening.dc.html`.

## Kiểm thử
Phải thử trên điện thoại thật: app đã đóng, máy khởi động lại, tiết kiệm pin, đổi múi giờ.

## Lịch sử
- 25/12/2026: tạo từ thiết kế đã duyệt.
- 29/12/2026: thêm nhắc cho mục từ web và nhắc tối.
