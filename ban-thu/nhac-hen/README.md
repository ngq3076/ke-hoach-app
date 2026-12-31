# Bản cài Android: những phần đã làm xong, và đo nhắc hẹn
Hôm nay, Ghi chú, Học từ thật của app (`src/modules/`), thông báo và widget từ vựng (mã Android ở đây), cộng một màn đo nhắc. Không đăng nhập, không máy chủ.

## Cài
Trên điện thoại, mở [trang tải](https://github.com/ngq3076/ke-hoach-app/releases/tag/ban-thu-nhac), bấm `thu-nhac.apk`, tải xong thì mở. Máy hỏi "cài từ nguồn không xác định" thì cho phép. Có bản mới thì tải và cài đè, từ đã học và việc đã ghi vẫn còn.

Khóa ký nằm ở bộ nhớ tạm của GitHub (`khoa-ban-thu-v1`), `.github/workflows/giu-khoa.yml` giữ cho nó không bị dọn. Mất khóa thì việc dựng dừng lại, đừng tạo khóa mới khi còn người đang dùng bản thử.

## Khi nhắc không nổ
Vào "Đo nhắc", mục 1: bật cho tới khi mọi dòng ghi "Ổn". Xiaomi, OPPO, vivo, realme: bật thêm "Tự khởi chạy" trong cài đặt app. Vẫn không nổ thì bấm "Chép kết quả", dán vào chat.

## Mã Android
| Tệp (`android/app/src/main/java/vn/kehoach/thunhac/`) | Lo việc gì |
|---|---|
| `HangTu.java` | từ nào tới lượt, giờ nhắc kế; không đụng Android, bài thử `HangTuTest.java` |
| `TuVung.java` | hẹn giờ, hiện thông báo, ghi lần bấm, vẽ widget |
| `TuVungReceiver.java`, `TuVungWidget.java` | chỗ Android gọi vào; không mở app |
| `TuVungPlugin.java` | cầu nối với app: `src/nhac-tu.ts` |
| `HangViec.java` | nhắc nào tới giờ, nhắc bù, hoãn, nhắc tối; không đụng Android, bài thử `HangViecTest.java` |
| `NhacViec.java`, `NhacViecReceiver.java`, `NhacViecPlugin.java` | hẹn giờ, hiện nhắc lịch, việc, mốc, ghi lần bấm; nối với app: `src/nhac-viec.ts` |
| `DoNhacPlugin.java` | đo giờ nổ, đọc cài đặt máy |

## Kết quả máy ảo (31/12/2026, bản 0.1.13, lần chạy 52953523857)
| Tình huống | Android 13 | Android 16 |
|---|---|---|
| App đã tắt | nổ, trễ 1,1 giây | nổ, trễ 0,7 giây |
| Nhắc bằng từ thật, app đã tắt | nổ đúng từ, trễ 0,8 giây | nổ đúng từ, trễ 1,1 giây |
| Bấm Nhớ trên thông báo | ghi nhật ký, app không bật | ghi nhật ký, app không bật |
| Bấm Hoãn | nhắc lại, app không bật | nhắc lại, app không bật |
| Bấm Xong | việc đánh dấu xong, app không bật | việc đánh dấu xong, app không bật |
| Widget: thêm, hiện nghĩa, Quên | đạt, app không bật | đạt, app không bật |
| Máy ngủ sâu | nổ, trễ 0,7 giây | nổ, trễ 0,7 giây |
| Sau khi khởi động lại, chưa mở app | nổ, trễ 1,0 giây | nổ, trễ 0,8 giây |
| Hẹn rơi đúng lúc máy tắt | nhắc bù sau 30 giây | nhắc bù sau 20 giây |
| Tự lưu dữ liệu | có tệp | có tệp |

Lần chạy 52950846650 có một nhắc trễ 14 giây trên Android 13, ngay sau khi máy ảo bật. Chưa rõ hẳn vì sao; bài đo giờ đợi tối đa 2 phút trước khi hẹn. Gặp lại thì phải xem kỹ, đừng chạy lại cho qua.

Điện thoại thật: thông báo nổ (người dùng báo 31/12/2026). Nút trên thông báo và widget: chưa thử.

## Đã biết từ mã của plugin (`@capacitor/local-notifications` 9.0.1)
- Khởi động lại máy thì plugin tự đặt lại nhắc. Đọc mã thì tưởng nhắc rơi lúc máy tắt sẽ nổ bù, nhưng máy ảo cho thấy mất luôn. Vì vậy app tự nhắc bù.
- Nút trên thông báo (Xong, Hoãn) **luôn mở app**, không xử lý ngầm được. Từ vựng, lịch, việc, mốc đã tự viết phần Android nên không vướng; plugin chung chỉ còn dùng ở màn Đo nhắc.
- Android 13 trở lên cho app lịch dùng báo thức chính xác mà không phải xin (`USE_EXACT_ALARM`).
- "Buộc dừng" app trong cài đặt thì mọi nhắc mất cho tới khi mở lại. Đây là luật của Android.

## Kiểm tra
- `npm test`: chọn lời nhắc (`src/core/reminders/`). `./gradlew testDebugUnitTest`: chọn từ, nhắc việc (GitHub chạy).
- `python3 thu/thu-giao-dien.py [thư mục ảnh]`: giao diện với plugin giả.
- `thu-may-ao.mjs`: GitHub chạy trên máy ảo Android 13 và 16: tắt app, nhắc bằng từ thật, bấm Nhớ, Hoãn, Xong trên thông báo, bấm widget, ngủ sâu, khởi động lại, nhắc bù. Điền `widget` hoặc `viec` để chỉ thử phần đó.

Cần Node 24, và `npm install` ở cả thư mục gốc.
