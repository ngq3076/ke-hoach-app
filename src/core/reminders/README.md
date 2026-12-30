# reminders: lời nhắc

## Luật
- Đặt ngay trên điện thoại bằng Capacitor Local Notifications, nổ cả khi app đã đóng. Web đợt 1 không nổ nhắc.
- Mục thêm trên web phải nhắc được dù chưa mở app điện thoại. Cách làm và độ trễ: thử ở chặng 1.
- Giờ nhắc tính tới phút. Một buổi có nhiều lần nhắc (ví dụ trước 1 ngày và trước 25 phút), hai lần trùng giờ thì chỉ nổ một. Bước có giờ thì nhắc đúng giờ đó; bước chưa có giờ chỉ nằm trong nhắc tối.
- Nhắc tối "mai có gì": gộp lịch, bước chuẩn bị và việc của ngày mai; giờ đổi được, mặc định 21:00 (đề xuất).
- Web cho biết điện thoại đã nhận lời nhắc hay chưa (đề xuất).
- Hai kênh thông báo: `quan-trong` (lịch, việc, mốc; kêu và hiện nổi) và `tu-vung` (lặng lẽ, không kêu). Người dùng tắt riêng từng kênh được.
- Android chặn ở 500 báo thức mỗi app nên không đặt hết: `chon-nhac.ts` chọn tối đa 400. Quan trọng đặt trước tới 60 ngày, để lâu không mở app vẫn được nhắc; từ vựng chỉ 7 ngày và chỉ dùng chỗ còn lại.
- Đặt lại mỗi khi mở app, sau khi đồng bộ và sau khi sửa. Chỉ hủy và đặt phần khác nhau (`doiChieu`).
- Trên thông báo: Xong, Hoãn 15 phút, Dời lịch. Với plugin hiện tại, bấm nút là mở app; muốn làm ngầm phải tự viết phần Android.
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
- 30/12/2026: thêm hai kênh, giới hạn số nhắc, `chon-nhac.ts` kèm test; bản thử chặng 1a ở `ban-thu/nhac-hen/`.
- 30/12/2026: nhiều lần nhắc cho một buổi, bước nhắc theo giờ riêng.
