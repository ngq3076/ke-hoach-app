# Ba sơ đồ trong báo cáo (bản chữ)

## Site map
5 mục chính; nút + ghi nhanh có ở mọi màn (đợt 2 thêm ảnh). Lần đầu mở: đăng nhập, cấp quyền, thử nhắc.

| Mục | Đợt 1 | Đợt 2 | Đợt 3 |
|---|---|---|---|
| Hôm nay | lịch trong ngày, sắp đến hạn, chi tiết việc | | |
| Lịch | tuần và ngày, thêm sự kiện | nhập TKB từ ảnh, xem lại rồi lưu | |
| Kế hoạch | mốc và checklist, việc cần làm | xếp giờ chuẩn bị | lộ trình học |
| Ghi chú | tìm và lọc, soạn, hộp ý tưởng | | |
| Tiện ích | bật tắt module, nhãn, mẫu checklist, quyền thông báo, tài khoản | Học tiếng Anh (làm sau đợt 1) | |

**Học tiếng Anh** (trong Tiện ích, thẻ riêng trên Hôm nay):

| Mục | Từ mới mỗi ngày | Bên trong |
|---|---|---|
| Tiếng Anh | New Vocab | 20 chủ đề → từ trong chủ đề → chi tiết từ |
| Chuyên ngành CNTT | New IT Vocab | 5 nhóm, 20 chủ đề → từ trong chủ đề → chi tiết từ |
| Dùng chung | | tra từ cả hai bộ, ôn lại, sổ từ, cài đặt (số từ, mức, chủ đề từng mục; giờ nhắc) |

## User flow
1. Lần đầu (đợt 1): đăng nhập → cấp 3 quyền cho nhắc hẹn → gửi nhắc thử sau 1 phút → vào Hôm nay hoặc thêm TKB.
2. Nhập TKB (đợt 2): chụp ảnh → app đọc, tô ô chưa chắc → sửa, chọn ngày học → lưu vào lịch kèm nhắc.
3. Ghi nhanh (đợt 1): bấm + → gõ một câu → xem app hiểu gì, sửa nếu sai → lưu.
4. Mốc (đợt 1): tạo mốc → checklist theo mẫu có sẵn hoặc tự thêm → chỉnh giờ từng bước tới phút → xếp vào giờ trống (đợt 2) → nhắc từng bước.
5. Lộ trình (đợt 3): mục tiêu, giờ mỗi tuần → AI đề xuất → sửa từng tuần → xếp giờ học vào lịch.
6. Nhắc hẹn (đợt 1): thông báo nổ → xong, hoãn hoặc dời → bỏ lỡ thì tối đó hỏi lại → đề xuất giờ trống khác (đợt 2).
7. Học từ mới (sau đợt 1): thông báo hoặc thẻ ở Hôm nay → chọn New Vocab hay New IT Vocab → xem từ, bấm Đã biết hoặc Lưu → từ đến hạn quay lại để ôn.
8. Chỉnh số từ (sau đợt 1): Học tiếng Anh → Cài đặt → tăng giảm từng mục, đặt 0 để tắt → áp dụng từ ngày mai.
9. Nhãn (đợt 1): bấm + ở dãy nhãn (Ghi chú, Thêm buổi) → gõ tên, Enter → dùng được ở mọi nơi; đổi tên, đổi màu, xóa ở Tiện ích, Nhãn.

## Kiến trúc
Web và Android (cùng mã Preact, TypeScript; Capacitor) ↔ Supabase (đăng nhập, dữ liệu, đồng bộ). Từ đợt 2: hàm máy chủ (giữ khóa AI, giới hạn lượt) → dịch vụ AI (đọc ảnh TKB, gợi ý lộ trình).
