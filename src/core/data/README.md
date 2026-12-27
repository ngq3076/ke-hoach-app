# data: dữ liệu dùng chung và đồng bộ

## Luật
- `profiles`: cài đặt, giờ rảnh, giờ ngủ.
- `events`: tên, giờ, địa điểm, lặp theo tuần (từ ngày, đến ngày), vai, nguồn.
- `tasks`: tên, hạn, xong chưa, mốc liên quan. Bước checklist là việc gắn với một mốc.
- `milestones`: ngày giờ, loại (nộp, thi, buổi dạy), vai.
- `reminders`: giờ nổ, gắn với sự kiện, việc hoặc mốc, trạng thái.
- Bảng nào cũng có `user_id`, `updated_at` và phân quyền theo dòng.
- Giờ lưu theo UTC, hiện theo giờ máy. Đổi bảng chỉ bằng migration.
- Sửa cùng một mục trên 2 máy: giữ bản sửa sau (đề xuất).

## Kiểm thử
Sửa lúc mất mạng rồi nối lại; 2 máy sửa cùng mục; người dùng khác không đọc được dữ liệu.

## Lịch sử
- 25/12/2026: tạo từ thiết kế đã duyệt.
