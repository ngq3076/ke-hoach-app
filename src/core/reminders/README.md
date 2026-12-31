# reminders: lời nhắc

## Luật
- **App tắt là tắt hẳn, không có phần nào chạy nền.** Nhắc được gửi sẵn vào báo thức của Android (Capacitor Local Notifications); tới giờ hệ thống tự hiện thông báo. Không dùng dịch vụ nền, không giữ thông báo thường trực. Web đợt 1 không nổ nhắc.
- Mục thêm trên web phải nhắc được dù chưa mở app điện thoại. Đây là chỗ duy nhất cần máy chủ đẩy xuống; cách làm và độ trễ thử ở chặng 5.
- Giờ nhắc tính tới phút. Một buổi có nhiều lần nhắc (ví dụ trước 1 ngày và trước 25 phút), hai lần trùng giờ thì chỉ nổ một. Bước có giờ thì nhắc đúng giờ đó; bước chưa có giờ chỉ nằm trong nhắc tối.
- Nhắc tối "mai có gì": gộp lịch, bước chuẩn bị và việc của ngày mai; giờ đổi được, mặc định 21:00 (đề xuất). Kèm tối đa 3 việc chưa có ngày, mở ra chọn Mai, Để sau hoặc Bỏ. Không có thông báo gộp buổi sáng.
- Web cho biết điện thoại đã nhận lời nhắc hay chưa (đề xuất).
- Hai kênh thông báo: `quan-trong` (lịch, việc, mốc; kêu và hiện nổi) và `tu-vung` (hiện nổi, không kêu; gắn tệp tiếng im lặng để nổi mà không kêu, chưa thử trên máy thật). Người dùng tắt riêng từng kênh được.
- Android chặn ở 500 báo thức mỗi app nên không đặt hết: `chon-nhac.ts` chọn tối đa 400. Quan trọng đặt trước tới 60 ngày, để lâu không mở app vẫn được nhắc; từ vựng chỉ 7 ngày và chỉ dùng chỗ còn lại.
- Đặt lại mỗi khi mở app, sau khi đồng bộ và sau khi sửa. Chỉ hủy và đặt phần khác nhau (`doiChieu`).
- Thông báo tối đa hai nút, chạm vào nội dung thì mở đúng mục (dời lịch làm ở đó). Lịch, việc, mốc: Xong, Hoãn 15 phút. Bước đầu 10 phút của việc khó: Bắt đầu, Hoãn. Từ vựng: Nhớ, Quên.
- Hoãn một việc tới lần thứ 2 thì hỏi kẹt gì, không lẳng lặng hoãn tiếp.
- Bấm nút không được mở app. Từ vựng đã làm được (`TuVung.java`); lịch, việc, mốc làm theo cùng cách ở chặng 4, hiện mới chạm để mở mục.
- Nhắc rơi lúc máy tắt: từ vựng đã nhắc bù; lịch, việc, mốc còn mất luôn. Mở máy lên phải báo bù một thông báo gộp các nhắc đã lỡ (chặng 4, tự viết).
- Bỏ lỡ thì tối đó app hỏi lại, không tự xóa việc.
- Android 13 trở lên phải xin quyền thông báo. Android 14 thường tắt sẵn quyền báo thức chính xác: xin bật, không được thì báo là nhắc có thể lệch giờ.
- Sửa hay xóa sự kiện, việc, mốc thì lời nhắc đổi theo (đề xuất).

## Màn hình
`Reminder.dc.html`, `Evening.dc.html`.

## Kiểm thử
Phải thử trên điện thoại thật: app đã đóng (và xem trong cài đặt máy là app không còn chạy), hẹn rơi lúc máy tắt, máy khởi động lại, tiết kiệm pin, đổi múi giờ.

## Lịch sử
- 25/12/2026: tạo từ thiết kế đã duyệt.
- 29/12/2026: thêm nhắc cho mục từ web và nhắc tối.
- 30/12/2026: thêm hai kênh, giới hạn số nhắc, `chon-nhac.ts` kèm test; bản thử chặng 1a ở `ban-thu/nhac-hen/`.
- 30/12/2026: nhiều lần nhắc cho một buổi, bước nhắc theo giờ riêng.
- 31/12/2026: chốt app không chạy nền; tối đa hai nút; từ vựng hiện nổi; ghi kết quả máy ảo (hẹn lúc máy tắt bị mất). Mới đổi đặc tả, chưa đổi mã.
- 31/12/2026: bản thử đặt nhắc bằng từ thật, kênh `tu-vung` hiện nổi.
- 31/12/2026: `nhac-muc.ts` ra danh sách nhắc từ lịch, việc, mốc; bản cài đã đặt nhắc thật.
