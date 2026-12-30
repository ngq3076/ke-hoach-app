# PRD đợt 1: lịch, mốc, ghi chú, nhắc hẹn
Trạng thái: đã duyệt 29/12/2026, trừ mục E. Quyết định nằm ở `DECISIONS.md`.

## Vấn đề
Lịch học, lịch dạy và việc cần chuẩn bị cần nằm một chỗ và được nhắc đúng lúc, để không lỡ mốc.
Bằng chứng hiện có: lời bạn mô tả nhu cầu. Persona và empathy map vẫn là giả định, 6 câu tự phỏng vấn chưa trả lời.

## Mục tiêu (đo trong 2 tuần dùng thật)
| Mục tiêu | Đạt khi |
|---|---|
| Nhắc đúng giờ lúc app đã đóng | không lỡ lần nhắc nào; lệch không quá 1 phút khi đã cấp quyền báo thức chính xác |
| Web và điện thoại khớp nhau | sửa trên web thì điện thoại thấy |
| Dùng hằng ngày | mở app ít nhất 10 trên 14 ngày |
| Ghi nhanh được | thêm một việc hoặc hạn dưới 15 giây |

## Không làm ở đợt 1
- Đọc thời khóa biểu, thông báo từ ảnh và tự xếp lịch: đợt 2.
- Lộ trình học, AI: đợt 3.
- Nhắc trên web: web để xem và sửa.
- Google Calendar, tổng kết tuần, Pomodoro, widget, quiz: để sau.

## Người dùng cần gì
1. Sáng mở app, thấy hôm nay có gì và mốc nào sắp tới.
2. Thêm lịch học, lịch dạy lặp theo tuần; nghỉ riêng một buổi.
3. Đặt mốc (nộp, thi, buổi dạy) và có sẵn các bước chuẩn bị kèm nhắc.
4. Gõ nhanh một câu để khỏi quên.
5. Ghi chú, tìm lại được dù gõ không dấu.
6. Khi mất mạng hoặc bị tắt quyền thông báo, app nói rõ điều gì không chạy.

## Yêu cầu
### P0, thiếu thì không phát hành
| Yêu cầu | Tiêu chí nhận |
|---|---|
| Đăng nhập và đồng bộ | hai máy thấy cùng dữ liệu; người khác không đọc được; sửa lúc mất mạng vẫn lên sau khi nối lại |
| Lịch tuần và ngày | thêm, sửa, xóa; lặp theo tuần từ ngày đến ngày; nghỉ một buổi không mất cả chuỗi; giờ kết thúc sớm hơn giờ bắt đầu thì báo lỗi |
| Mốc có checklist | mẫu tự thêm, có sẵn 3; bước đặt tới từng phút, trước hoặc sau mốc; mốc ngay hôm nay vẫn tạo được |
| Nhắc hẹn trên điện thoại | đặt tới từng phút, một buổi nhiều lần nhắc; nổ khi app đóng và sau khi khởi động lại máy; có Xong, Hoãn 15 phút, Dời lịch; sửa hay xóa mục thì lời nhắc đổi theo |
| Ghi nhanh | gõ một câu, xem lại rồi mới lưu |
| Học kỳ và môn | tạo học kỳ một lần; thêm môn theo thứ và tiết; tuần nghỉ tự bỏ buổi và bỏ nhắc; hạn, ghi chú gắn được với môn |
| Không mất dữ liệu | xóa nhầm khôi phục được trong 30 ngày; xuất ra tệp và nhập lại được |
| Ghi chú | nhãn tự thêm, gắn mốc, hộp ý tưởng |
| Màn Hôm nay | lịch trong ngày, cần làm, sắp đến hạn kèm số ngày còn lại |
| Đặt nhắc cho mục thêm trên web | thêm trên web, không mở app điện thoại, điện thoại vẫn nhắc. Độ trễ cho phép: chốt sau khi thử ở chặng 1 |

### P1, thuộc đợt 1; chậm thì cắt D, C trước
- A. Học bù, đổi giờ hoặc phòng riêng một buổi.
- B. Việc lặp theo tháng, năm.
- C. Báo trùng giờ.
- D. Nhắc buổi tối "mai có gì".
- E. Mẫu ghi chú sau buổi dạy (chưa duyệt).

### P2, chưa làm nhưng chừa đường
Tiện ích cắm qua `provides` (xem `src/core/CONTRACT.md`): Học tiếng Anh, điểm danh, tính điểm, sổ dự án.

## Câu hỏi còn mở
| Câu hỏi | Ai trả lời | Chặn việc code? |
|---|---|---|
| Làm bằng đồng bộ nền hay thông báo đẩy, độ trễ bao nhiêu? | kỹ thuật (mình thử) | có |
| Mục E có vào đợt 1 không? | bạn | không |
