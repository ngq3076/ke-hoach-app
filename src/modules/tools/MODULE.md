# tools: Tiện ích

## Mục đích
Bật tắt tiện ích, chỉnh cài đặt, kiểm tra quyền thông báo.

## Màn hình
Một màn, có quyền và nhắc thử, nhắc tối, nhãn (đổi tên, đổi màu, thêm, xóa), mẫu checklist, thùng rác, sao lưu, tài khoản. Mẫu checklist nằm ở Kế hoạch, giờ tiết nằm ở Lịch. Giờ rảnh để đợt 2, khi có xếp lịch.

## Dữ liệu
Không có bảng riêng. Cài đặt lưu ở `profiles`.

## Luật
- Danh sách tiện ích do lõi đưa, không viết cứng.
- Phần cài đặt của tiện ích nào do tiện ích đó khai `provides.settings`.
- Hiện trạng thái quyền và nút gửi nhắc thử.

## Kiểm thử
Tắt một tiện ích rồi mở các màn khác; quyền bị tắt; đăng xuất khi còn thay đổi chưa đồng bộ.

## Lịch sử
- 25/12/2026: tạo từ khung sườn đã duyệt.
- 29/12/2026: vẽ bản chi tiết.
- 30/12/2026: thêm bảng giờ tiết, thùng rác, xuất dữ liệu.
- 30/12/2026: có trang trống trong khung app (`Trang.tsx`), chưa có tính năng.
- 30/12/2026: giao diện theo quy chuẩn gọn, bỏ chữ giải thích.
- 30/12/2026: thêm màn Nhãn.
- 31/12/2026: có mã: danh sách tiện ích, bật tắt và đổi giờ nhắc tối.
- 31/12/2026: nhãn, thùng rác, xuất và nhập dữ liệu.
- 31/12/2026: màn Tài khoản.
- 31/12/2026: màn Sao lưu hiện lần tự lưu gần nhất, lỗi thì báo.
