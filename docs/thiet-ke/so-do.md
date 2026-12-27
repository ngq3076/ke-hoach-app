# Ba sơ đồ trong báo cáo (bản chữ)

## Site map
5 mục chính; nút + ghi nhanh có ở mọi màn (đợt 2 thêm ảnh). Lần đầu mở: đăng nhập, cấp quyền, thử nhắc.

| Mục | Đợt 1 | Đợt 2 | Đợt 3 |
|---|---|---|---|
| Hôm nay | lịch trong ngày, sắp đến hạn, chi tiết việc | | |
| Lịch | tuần và ngày, thêm sự kiện | nhập TKB từ ảnh, xem lại rồi lưu | |
| Kế hoạch | mốc và checklist, việc cần làm | xếp giờ chuẩn bị | lộ trình học |
| Ghi chú | tìm và lọc, soạn, hộp ý tưởng | | |
| Tiện ích | bật tắt module, mẫu checklist, quyền thông báo, tài khoản | | |

## User flow
1. Lần đầu (đợt 1): đăng nhập → cấp 3 quyền cho nhắc hẹn → gửi nhắc thử sau 1 phút → vào Hôm nay hoặc thêm TKB.
2. Nhập TKB (đợt 2): chụp ảnh → app đọc, tô ô chưa chắc → sửa, chọn ngày học → lưu vào lịch kèm nhắc.
3. Ghi nhanh (đợt 1): bấm + → gõ một câu → xem app hiểu gì, sửa nếu sai → lưu.
4. Mốc (đợt 1): tạo mốc → checklist theo mẫu → xếp vào giờ trống (đợt 2) → nhắc từng bước.
5. Lộ trình (đợt 3): mục tiêu, giờ mỗi tuần → AI đề xuất → sửa từng tuần → xếp giờ học vào lịch.
6. Nhắc hẹn (đợt 1): thông báo nổ → xong, hoãn hoặc dời → bỏ lỡ thì tối đó hỏi lại → đề xuất giờ trống khác (đợt 2).

## Kiến trúc
Web và Android (cùng mã React, TypeScript; Capacitor) ↔ Supabase (đăng nhập, dữ liệu, đồng bộ). Từ đợt 2: hàm máy chủ (giữ khóa AI, giới hạn lượt) → dịch vụ AI (đọc ảnh TKB, gợi ý lộ trình).
