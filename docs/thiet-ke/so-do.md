# Ba sơ đồ trong báo cáo (bản chữ)

## Site map
5 mục chính; nút + ghi nhanh có ở mọi màn (đợt 2 thêm ảnh). Lần đầu mở: đăng nhập, cấp quyền, thử nhắc.

| Mục | Đợt 1 | Đợt 2 | Đợt 3 |
|---|---|---|---|
| Hôm nay | lịch trong ngày, sắp đến hạn, chi tiết việc | | |
| Lịch | bảng tuần và tháng, chi tiết ở dưới; chọn lịch học, cá nhân; thêm lịch học, sự kiện | nhập TKB từ ảnh, xem lại rồi lưu | |
| Kế hoạch | mốc và checklist, việc cần làm | xếp giờ chuẩn bị | lộ trình học |
| Ghi chú | tìm và lọc, soạn, hộp ý tưởng | | |
| Tiện ích | bật tắt module, Học tiếng Anh, nhãn, mẫu checklist, quyền thông báo, tài khoản | | |

**Học tiếng Anh** (trong Tiện ích, thẻ riêng trên Hôm nay):

| Mục | Từ mới mỗi ngày | Bên trong |
|---|---|---|
| Tiếng Anh | New Vocab | 20 chủ đề → từ trong chủ đề → chi tiết từ |
| Chuyên ngành CNTT | New IT Vocab | 5 nhóm, 20 chủ đề → từ trong chủ đề → chi tiết từ |
| Dùng chung | | tra từ cả hai bộ, học một lượt, ôn lại, sổ từ, cài đặt (số từ, mức, chủ đề từng mục; các giờ nhắc) |

## User flow
1. Lần đầu (đợt 1): đăng nhập → cấp 3 quyền cho nhắc hẹn → gửi nhắc thử sau 1 phút → vào Hôm nay hoặc thêm TKB.
2. Nhập TKB (đợt 2): chụp ảnh → app đọc, tô ô chưa chắc → sửa, chọn ngày học → lưu vào lịch kèm nhắc.
3. Ghi nhanh (đợt 1): bấm + → gõ một hay nhiều việc → xem app hiểu gì, chọn ở chỗ ghi "Chưa rõ", sửa nếu sai → lưu → hiện ở Hôm nay. Chạm một mục để sửa, xong, xóa (có Hoàn tác).
4. Mốc (đợt 1): tạo mốc → checklist theo mẫu có sẵn hoặc tự thêm → chỉnh giờ từng bước tới phút → xếp vào giờ trống (đợt 2) → nhắc từng bước.
5. Lộ trình (đợt 3): mục tiêu, giờ mỗi tuần → AI đề xuất → sửa từng tuần → xếp giờ học vào lịch.
6. Nhắc hẹn (đợt 1): thông báo nổ → Xong hoặc Hoãn (hoãn lần 2 thì hỏi kẹt gì), chạm vào để dời → bỏ lỡ thì tối đó hỏi lại → đề xuất giờ trống khác (đợt 2).
7. Học từ mỗi ngày (đợt 1): tới giờ đã đặt, thông báo hiện một từ → chạm mở đúng từ (từ ôn che nghĩa, bấm Hiện nghĩa) → Nhớ hoặc Quên → đến hạn thì quay lại. Mở app: trang chính → "Học N từ".
   Không mở app: bấm Nhớ hoặc Quên trên thông báo (Quên thì hiện nghĩa); widget: Hiện nghĩa → Nhớ hoặc Quên → từ kế. Thêm widget: Cài đặt → Widget, Thêm.
   Đố từ: trang chính → Đố từ → chọn một trong bốn từ → tối đa 10 câu → xem lại từ sai.
   Học lúc rảnh (đợt 1): Học tiếng Anh → chủ đề → mức → học 20 từ một lượt, đọc nghĩa và ngữ pháp → Nhớ hoặc Quên.
8. Chỉnh số từ, giờ nhắc (đợt 1): Học tiếng Anh → Cài đặt → tăng giảm từng mục, đặt 0 để tắt; chọn mức, chủ đề; thêm hoặc bỏ giờ nhắc → áp dụng ngay.
9. Nhãn (đợt 1): bấm + ở dãy nhãn (Ghi chú, Thêm buổi) → gõ tên, Enter → dùng được ở mọi nơi; đổi tên, đổi màu, xóa ở Tiện ích, Nhãn.

## Kiến trúc
Web và Android (cùng mã Preact, TypeScript; Capacitor) ↔ Firebase (đăng nhập, dữ liệu, đồng bộ). Từ đợt 2: hàm máy chủ (giữ khóa AI, giới hạn lượt) → dịch vụ AI (đọc ảnh TKB, gợi ý lộ trình).
