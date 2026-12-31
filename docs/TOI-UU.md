# Kế hoạch tối ưu app
Lập 30/12/2026. Số đo lấy trong Chrome giả lập điện thoại (CPU chậm 4 lần), chưa đo trên máy thật. Cách đo lại: `docs/do-hieu-nang/`.

## Ý chính
**Mọi màn đọc từ dữ liệu nằm trên máy, mạng chỉ chạy nền.** Người dùng không bao giờ phải chờ tải mới thấy chữ. App giữ nhẹ vì kho từ không nằm trong bản cài.

## 1. Kho từ đặt trên mạng
| Cách | Bản cài nặng thêm | Mở một từ | Mất mạng |
|---|---|---|---|
| Gói hết vào app | khoảng 0,65 MB | tức thì | dùng được |
| Mở từ nào tải từ đó | 0 | 90 ms (4G tốt) đến 340 ms (4G yếu) | không dùng được |
| **Tải nền một lần, giữ trên máy (chọn)** | khoảng 18 KB, là 120 từ mẫu | dưới 2 ms | dùng được |

- Lúc đo, kho có 6.024 từ, nén còn khoảng 0,65 MB, chia 14 gói (nay thêm bộ CNTT, cả hai khoảng 0,84 MB). Tải xong trong 1,9 giây (4G tốt) hoặc 6,6 giây (4G yếu).
- Thứ tự tải: 120 từ mẫu có sẵn (làm ở cuối chặng 5, trước đó lần đầu mở phải có mạng), mục tra từ (58 KB), gói cấp đang học, rồi các gói còn lại. Máy bật tiết kiệm dữ liệu thì chỉ tải cấp đang học.
- Tên gói có mã nội dung: sửa vài từ thì máy chỉ tải lại gói chứa từ đó (khoảng 50 KB).
- Từ của 30 ngày tới được chép sẵn vào ngăn riêng, nên màn Hôm nay và thông báo không cần đọc kho.
- Tìm kiếm chạy trên máy: khoảng 2 ms cho 6.024 từ, gõ không dấu vẫn ra.

**Đặt ở đâu**
| Nơi | Được | Mất |
|---|---|---|
| **Repo GitHub công khai, phát qua jsDelivr (chọn)** | miễn phí, không giới hạn băng thông, tự nén, có máy chủ gần | phải công khai kho từ |
| GitHub Pages của cùng repo (dự phòng) | khi jsDelivr hỏng, app tự chuyển sang | giới hạn mềm 100 GB mỗi tháng |
| Supabase Storage (đặc tả cũ) | để riêng tư được | gói miễn phí tạm dừng dự án sau một tuần ít dùng, 5 GB tải ra mỗi tháng |

Bản xuất chỉ gồm từ tự soạn và nguồn mở (`xuat-kho.mjs`). 2.206 từ còn nghĩa từ điển cũ chưa rõ giấy phép không được xuất.

## 2. Mã app nhẹ
Dung lượng đo được, đã nén gzip:

| Phần | Mặc định | Đề xuất | Bớt được |
|---|---|---|---|
| Giao diện | React 67 KB | Preact qua lớp tương thích 8 KB, vẫn viết như React | 59 KB |
| Supabase | trọn bộ 59 KB | chỉ đăng nhập và đọc ghi bảng 30 KB, nạp sau khi màn đầu đã hiện | 29 KB, và không chặn màn đầu |
| Điều hướng | react-router 33 KB | tự viết, app chỉ có khoảng 10 đường dẫn, ước 1 KB | 32 KB |
| Phông Be Vietnam Pro | 4 độ đậm, 190 KB, tải từ Google | 2 độ đậm (400, 600), chỉ chữ Latin và Việt, để trong app: 71 KB | 119 KB và một lượt gọi ra ngoài |

- Mỗi tiện ích là một tệp riêng, chỉ nạp khi mở. Rảnh thì nạp trước màn hay mở kế tiếp.
- Không dùng thư viện biểu đồ, lịch, giao diện có sẵn. Biểu tượng là SVG viết thẳng.

## 3. Dữ liệu và đồng bộ
- Ghi vào máy trước, màn đổi ngay, rồi đẩy lên máy chủ sau. Mất mạng thì xếp hàng chờ.
- Kéo về chỉ những dòng mới hơn lần trước, theo số thứ tự do máy chủ đánh. Không dùng `updated_at` của máy: sửa lúc mất mạng rồi đẩy muộn sẽ bị bỏ sót. Không giữ kết nối thời gian thực ở đợt 1.
- Chỉ đọc khoảng ngày đang xem (tuần này, tuần trước, tuần sau).
- Danh sách dài chỉ vẽ phần đang thấy.

## 4. Pin và thông báo
**App tắt là tắt hẳn, không giữ RAM.** Nhắc gửi sẵn vào báo thức của Android, tới giờ hệ thống tự hiện, app không phải thức để canh. Trên máy ảo, tiến trình app đã tắt mà nhắc vẫn nổ, trễ 0,7 giây (Android 16) và 3,8 giây (Android 13).

| Cách | RAM khi app tắt | Đúng giờ | Mất mạng |
|---|---|---|---|
| **Báo thức của Android (đang dùng)** | không giữ | trễ vài giây trên máy ảo | vẫn nhắc |
| Máy chủ Vercel đẩy thông báo | không giữ | gói miễn phí lệch tới 15 phút | không nhắc |
| App tự chạy nền | giữ suốt | tùy hãng máy | vẫn nhắc |

- Máy chủ đẩy chỉ đáng dùng cho mục thêm trên web, để điện thoại biết mà đặt nhắc (chặng 5). Mức lệch của Vercel: https://vercel.com/docs/schedules/limits (xem 31/12/2026, đang thử nghiệm nên có thể đổi).
- Widget do màn hình chính vẽ, app không phải mở. Bấm nút thì máy chỉ gọi một đoạn mã ngắn rồi tắt.
- Đồng bộ khi mở app, khi có thay đổi, và khi có thông báo đẩy; không hỏi định kỳ.

## 5. Mức phải giữ
Đưa vào kiểm tra tự động khi có mã; vượt thì báo lỗi.

| Chỉ số | Mức |
|---|---|
| Mã phải tải để thấy màn đầu | tối đa 60 KB nén |
| Mỗi tiện ích | tối đa 25 KB nén |
| Mở app lần sau, từ lúc chạm tới lúc thấy Hôm nay | dưới 1 giây trên máy tầm trung |
| Chuyển màn, tìm từ, mở từ | dưới 100 ms |
| Bản cài Android | dưới 8 MB (ước, chưa dựng thử) |

## 6. Làm lúc nào
| Lúc (`KE-HOACH-DOT-1.md`) | Việc tối ưu |
|---|---|
| Khung | xong 30/12: Preact, phông trong app, đo dung lượng khi dựng. Màn đầu 9,8 KB nén |
| Chặng 1 | kho trên máy, tải nền kho từ, tìm trên máy |
| Chặng 2 | đo RAM lúc app đã tắt, trên điện thoại thật |
| Mọi chặng | mỗi tiện ích một tệp, đo lại sau từng cái; ghi vào máy trước |
| Chặng 5 | nạp Supabase muộn, chỉ phần đăng nhập và đọc ghi bảng |

## Đã duyệt 30/12
Repo công khai cho kho từ (chỉ dữ liệu) và Preact thay React.
