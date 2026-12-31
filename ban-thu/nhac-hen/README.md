# Bản cài thử: học từ và đo nhắc hẹn
Phần Học tiếng Anh thật của app (`src/modules/vocab/`), cộng một màn đo nhắc. Không đăng nhập, không máy chủ. Trả lời hai câu:
1. Đóng app rồi thì điện thoại của bạn có nhắc đúng giờ không?
2. **Từ hiện lên thì bạn có bấm không?**

## Cài
Trên điện thoại, mở [trang tải](https://github.com/ngq3076/ke-hoach-app/releases/tag/ban-thu-nhac), bấm `thu-nhac.apk`, tải xong thì mở. Máy hỏi "cài từ nguồn không xác định" thì cho phép. Có bản mới thì tải và cài đè, từ đã học vẫn còn.

Khóa ký nằm ở bộ nhớ tạm của GitHub (`khoa-ban-thu-v1`), `.github/workflows/giu-khoa.yml` giữ cho nó không bị dọn. Mất khóa thì việc dựng dừng lại, đừng tạo khóa mới khi còn người đang dùng bản thử.

## Dùng 7 ngày
1. Mở app lúc có mạng, cho phép thông báo. Bấm biểu tượng cài đặt để chọn số từ, mức, chủ đề, giờ nhắc.
2. Vào "Đo nhắc", mục 1: bật cho tới khi mọi dòng ghi "Ổn". Xiaomi, OPPO, vivo, realme: bật thêm "Tự khởi chạy" trong cài đặt app.
3. Dùng như bình thường. Thấy từ hiện lên thì bấm hay kệ tùy bạn, đừng ép mình: con số thật mới có ích.
4. Sau 7 ngày: "Đo nhắc", bấm "Chép kết quả", dán vào chat. Dòng "Nhắc từ" ghi số lần tới giờ và số lần bấm.

Muốn thử nhắc ngay: "Đo nhắc", đặt 1 phút, vuốt app khỏi danh sách gần đây, tắt màn hình, chờ. Thấy nhắc thì mở app, đừng gạt đi, app cần đọc giờ nổ.

## Đạt khi
Nhắc lệch dưới 1 phút. Trong khoảng 21 lần nhắc: bấm từ 14 lần thì làm widget, dưới 7 lần thì đổi cách.

## Kết quả máy ảo (31/12/2026, lần chạy 52912430704)
| Tình huống | Android 13 | Android 16 |
|---|---|---|
| App đã tắt | nổ, trễ 0,8 giây | nổ, trễ 0,4 giây |
| Nhắc bằng từ thật, app đã tắt | nổ đúng từ, trễ 0,8 giây | nổ đúng từ, trễ 0,6 giây |
| Máy ngủ sâu | nổ, trễ 0,5 giây | nổ, trễ 0,7 giây |
| Sau khi khởi động lại, chưa mở app | nổ, trễ 0,6 giây | nổ, trễ 0,8 giây |
| Hẹn rơi đúng lúc máy tắt | **mất luôn** | **mất luôn** |

Điện thoại thật: chưa thử.

## Đã biết từ mã của plugin (`@capacitor/local-notifications` 9.0.1)
- Khởi động lại máy thì plugin tự đặt lại nhắc. Đọc mã thì tưởng nhắc rơi lúc máy tắt sẽ nổ bù, nhưng máy ảo cho thấy mất luôn.
- Nút trên thông báo (Xong, Hoãn) **luôn mở app**, không xử lý ngầm được. Muốn hoãn mà không mở app thì phải tự viết phần Android.
- Android 13 trở lên cho app lịch dùng báo thức chính xác mà không phải xin (`USE_EXACT_ALARM`).
- "Buộc dừng" app trong cài đặt thì mọi nhắc mất cho tới khi mở lại. Đây là luật của Android.

## Kiểm tra
- `npm test`: chọn lời nhắc (`src/core/reminders/chon-nhac.ts`).
- `python3 thu/thu-giao-dien.py [thư mục ảnh]`: giao diện với plugin giả.
- `thu-may-ao.mjs`: GitHub chạy trên máy ảo Android 13 và 16: tắt app, nhắc bằng từ thật, ngủ sâu, khởi động lại.

Cần Node 24, và `npm install` ở cả thư mục gốc.
