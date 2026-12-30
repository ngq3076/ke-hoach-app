# Kế hoạch làm đợt 1
Duyệt lại 30/12/2026: chia theo phần, mỗi tính năng làm trọn rồi mới sang cái kế. Chưa gắn ngày. Cách làm từng phần: `docs/KHUNG-QUAN-LY.md`.

**Người làm:** mình viết thiết kế và mã; bạn duyệt và thử.

| Bước | Phần | Xong khi |
|---|---|---|
| 1 | Khung: menu, 5 trang trống, chuyển trang, chặn lỗi | bạn bấm thử và duyệt |
| 2 | `data` lưu trên máy: sự kiện, việc, mốc, học kỳ, môn, thùng rác, xuất và nhập dữ liệu | tắt mở app dữ liệu còn nguyên; xuất rồi nhập lại y như cũ |
| 3 | Từng tính năng một: Lịch, Hôm nay, Kế hoạch (kèm ghi nhanh), Ghi chú (kèm tìm kiếm), mục Tiện ích | tình huống thử trong `MODULE.md` qua, bạn duyệt |
| 4 | Đăng nhập, đồng bộ web và điện thoại | sửa trên web, điện thoại thấy; mất mạng rồi có lại không mất gì |
| 5 | Học tiếng Anh, hai mục Tiếng Anh và Chuyên ngành CNTT: đọc kho, màn học, rồi lịch ôn và tra từ | theo `MODULE.md` của Từ vựng |

**Chạy song song, không chờ các bước trên**
- Bản thử nhắc hẹn (`ban-thu/nhac-hen/`): đặt giờ, tắt app, xem có báo không. Đây vẫn là rủi ro lớn nhất, nên phải có kết quả trên điện thoại thật **trước khi ghép nhắc hẹn vào Lịch**.
- Kho từ điển: sửa lúc nào cũng được.

## Phải giữ để sau này không làm lại
- Đồng bộ lùi tới bước 4, nhưng bước 2 đã ghi đủ `id`, `edited_at`, `deleted_at` và hàng chờ thay đổi như `src/core/data/README.md`.
- Nhắc cho mục thêm trên web cần đồng bộ, nên chỉ thử được ở bước 4.
- Trước bản cài Android đầu tiên của app thật: tạo khóa ký cố định, cất ở GitHub Secrets và một bản riêng ngoài GitHub. Mất khóa là phải gỡ app cài lại.

## Cắt gì nếu chậm
Bỏ D, C trước. A và B giữ vì đổi cách lưu dữ liệu.

## Xong một bước
`npm run kiem` và `npm run build` qua; ghi "Lịch sử"; cập nhật bảng; commit; bạn thử phần chạm được.
