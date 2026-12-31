# Kế hoạch làm đợt 1
Duyệt lại 31/12/2026: 5 chặng, mỗi chặng ra một thứ dùng được ngay trên điện thoại. Chưa gắn ngày. Cách làm từng phần: `docs/KHUNG-QUAN-LY.md`.

**Người làm:** mình viết thiết kế và mã; bạn duyệt và thử.

| Chặng | Làm gì | Phần đụng tới | Xong khi |
|---|---|---|---|
| 1, đã có mã | Học từ: chọn số từ, mức, chủ đề, giờ nhắc; học theo chủ đề lúc rảnh; Nhớ, Quên; thông báo bằng từ thật. Chạy trong bản cài thử | `vocab`, `ban-thu` | dùng trên điện thoại 7 ngày, tắt mở không mất gì; đếm được số lần bấm vào thông báo |
| 2, đã có mã | Widget; nút Nhớ, Quên không mở app; một minigame (không phải dạng nghe) | `vocab`, `reminders` | học đủ số từ trong ngày mà không mở app |
| 3, đã có mã | Ghi nhanh, kèm danh sách ở Hôm nay để thấy việc vừa ghi | `capture`, `data`, `today` | 20 câu gõ kiểu của bạn: đúng, hoặc tô màu chỗ mơ hồ |
| 4 | Nhắc hẹn: bước đầu 10 phút, hoãn 2 lần thì hỏi, nhắc tối | `reminders`, `plan`, `today` | nổ đúng giờ trên điện thoại thật |
| 5 | Lịch, học kỳ và môn, Kế hoạch đủ mốc, Ghi chú, tìm kiếm, đăng nhập, web, đồng bộ. Làm sau cùng: phần nghe của Học tiếng Anh, 120 từ mẫu để mở được lúc chưa có mạng | các phần còn lại, `vocab` | sửa trên web, điện thoại thấy; mất mạng rồi có lại không mất gì; bấm loa trên điện thoại nghe được; lần đầu mở app lúc mất mạng vẫn có từ |

Khung app (menu, 5 trang trống) đã viết xong 30/12, chờ bạn bấm thử.

**Chạy song song, không chờ chặng nào**
- Bản thử nhắc hẹn (`ban-thu/nhac-hen/`): bản cài đã dựng được, **việc của bạn là thử trên điện thoại thật**. Nay gộp vào chặng 1: cùng một bản cài.
- Kho từ điển: đủ dùng cho chặng 1, chỉ sửa khi thấy sai.

## Phải giữ để sau này không làm lại
- Đồng bộ ở chặng 5, nhưng từ chặng 1 đã ghi đủ `id`, `edited_at`, `deleted_at` và hàng chờ thay đổi như `src/core/data/README.md`.
- Nhắc cho mục thêm trên web cần đồng bộ, nên chỉ thử được ở chặng 5.
- Trước bản cài đầu tiên của app thật (sau bản thử): tạo khóa ký cố định, cất ở GitHub Secrets và một bản riêng ngoài GitHub. Mất khóa là phải gỡ app cài lại.

## Cắt gì nếu chậm
C đã lùi ra sau đợt 1. Chậm nữa thì bỏ D. A và B giữ vì đổi cách lưu dữ liệu.

## Xong một chặng
`npm run kiem` và `npm run build` qua; ghi "Lịch sử"; cập nhật bảng; commit; rồi làm tiếp chặng kế, không chờ dùng thử (người dùng chốt 31/12). Có lỗi thì báo, sửa đúng phần đó.
