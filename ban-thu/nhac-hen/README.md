# Bản thử nhắc hẹn
Một màn, không đăng nhập, không máy chủ. Trả lời đúng một câu: **đóng app rồi thì điện thoại của bạn có nhắc đúng giờ không?**

## Cài
Mở [lần dựng ngày 30/12](https://github.com/ngq3076/ke-hoach-app/actions/runs/52727453565) (phải đăng nhập GitHub), kéo xuống Artifacts, tải `thu-nhac`, giải nén rồi mở tệp `.apk` trên điện thoại. Mục Releases còn trống vì một tình huống trên máy ảo chưa đạt. Máy hỏi "cài từ nguồn không xác định" thì cho phép trình duyệt đó.

## Thử (khoảng 10 phút, cộng một đêm)
1. Mục 1 trong app: bật cho tới khi mọi dòng ghi "Ổn". Xiaomi, OPPO, vivo, realme: bật thêm "Tự khởi chạy" trong cài đặt app.
2. Đặt 1 phút, vuốt app khỏi danh sách gần đây, tắt màn hình, chờ.
3. Đặt 15 phút, khởi động lại máy, không mở app, chờ.
4. Trước khi ngủ bấm "Thử qua đêm", rút sạc, sáng mở app.
5. Bấm "Chép kết quả" và dán vào chat.

Thấy nhắc thì **mở app, đừng gạt nhắc đi**: app đọc giờ nổ từ thanh thông báo. Khởi động lại máy sau khi nhắc nổ cũng làm mất số đo.

## Đạt khi
Bước 2 và 3 lệch dưới 1 phút; qua đêm đủ 6 trên 6 nhắc.

## Kết quả máy ảo (30/12/2026)
| Tình huống | Android 13 | Android 16 |
|---|---|---|
| App đã tắt | nổ, trễ 3,8 giây | nổ, trễ 0,7 giây |
| Máy ngủ sâu | nổ, trễ 1,2 giây | nổ, trễ 0,5 giây |
| Sau khi khởi động lại, chưa mở app | nổ, trễ 0,5 giây | nổ, trễ 0,7 giây |
| Hẹn rơi đúng lúc máy tắt | **mất luôn** | **mất luôn** |

Điện thoại thật: chưa thử.

## Đã biết từ mã của plugin (`@capacitor/local-notifications` 9.0.1)
- Khởi động lại máy thì plugin tự đặt lại nhắc. Đọc mã thì tưởng nhắc rơi lúc máy tắt sẽ nổ bù, nhưng máy ảo cho thấy mất luôn.
- Nút trên thông báo (Xong, Hoãn) **luôn mở app**, không xử lý ngầm được. Muốn hoãn mà không mở app thì phải tự viết phần Android.
- Android 13 trở lên cho app lịch dùng báo thức chính xác mà không phải xin (`USE_EXACT_ALARM`).
- "Buộc dừng" app trong cài đặt thì mọi nhắc mất cho tới khi mở lại. Đây là luật của Android.

## Kiểm tra
- `npm test`: chọn lời nhắc (`src/core/reminders/chon-nhac.ts`).
- `python3 thu/thu-giao-dien.py`: giao diện với plugin giả.
- `thu-may-ao.mjs`: GitHub chạy trên máy ảo Android 13 và 16: tắt app, ngủ sâu, khởi động lại.

Cần Node 24.
