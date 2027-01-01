# PRD đợt 1: học từ, ghi nhanh, nhắc hẹn, lịch, ghi chú
Trạng thái: đã duyệt 29/12/2026, trừ mục E; đổi phạm vi 31/12/2026. Quyết định nằm ở `DECISIONS.md`.

## Vấn đề
Lười, hay trì hoãn, ghi chú lộn xộn. App phải tự tìm tới người dùng qua thông báo và widget, không trông vào việc họ nhớ mở app.
Lịch học, lịch dạy và việc cần chuẩn bị cần nằm một chỗ và được nhắc đúng lúc, để không lỡ mốc.
Bằng chứng hiện có: lời bạn mô tả nhu cầu. Persona và empathy map vẫn là giả định, 6 câu tự phỏng vấn chưa trả lời.

## Mục tiêu (mỗi chặng đo trong lúc dùng thật)
| Mục tiêu | Đạt khi |
|---|---|
| Nhắc đúng giờ lúc app đã đóng | không lỡ lần nhắc nào; lệch không quá 1 phút khi đã cấp quyền báo thức chính xác |
| Web và điện thoại khớp nhau | sửa trên web thì điện thoại thấy |
| Học từ mà không cần mở app | trả lời được từ ngay trên thông báo và widget; số lần bấm xem ở màn Đo nhắc |
| Ghi nhanh được | thêm một việc hoặc hạn dưới 15 giây |

## Không làm ở đợt 1
- Đọc thời khóa biểu, thông báo từ ảnh và tự xếp lịch: đợt 2.
- Lộ trình học, AI: đợt 3.
- Nhắc trên web: web để xem và sửa.
- Báo trùng giờ, Google Calendar, tổng kết tuần, Pomodoro: để sau.
- Bản tin buổi sáng. Phần chạy nền khi app đã tắt.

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
| Học từ mỗi ngày | mỗi mục tự chọn số từ (0 đến 30), mức, chủ đề; học theo chủ đề lúc rảnh, có ngữ pháp từng từ; Nhớ, Quên; tắt mở app không mất; một minigame (chặng 2) |
| Từ ra ngoài app | widget và thông báo nổi, mỗi lần một từ, vào các giờ tự đặt; học được mà không mở app |
| Tắt app là tắt hẳn | vuốt tắt app thì không còn phần nào của app chạy nền, thông báo vẫn tới |
| Đăng nhập và đồng bộ | hai máy thấy cùng dữ liệu; người khác không đọc được; sửa lúc mất mạng vẫn lên sau khi nối lại |
| Lịch tuần và tháng | tách lịch học và lịch cá nhân; nhập lịch học theo tiết hoặc giờ; thêm, sửa, xóa; lặp theo tuần từ ngày đến ngày; nghỉ một buổi không mất cả chuỗi; giờ kết thúc sớm hơn giờ bắt đầu thì báo lỗi |
| Mốc có checklist | mẫu tự thêm, có sẵn 3; bước đặt tới từng phút, trước hoặc sau mốc; mốc ngay hôm nay vẫn tạo được |
| Nhắc hẹn trên điện thoại | đặt tới từng phút, một buổi nhiều lần nhắc; nổ khi app đóng và sau khi khởi động lại máy; nhiều nhất hai nút (Xong, Hoãn), chạm vào thì mở đúng mục để dời; sửa hay xóa mục thì lời nhắc đổi theo |
| Ghi nhanh | một ô, một hay nhiều việc; xem lại rồi mới lưu; chỗ mơ hồ tô màu và để trống; vẫn nhập tay được |
| Học kỳ và môn | tạo học kỳ một lần; thêm môn theo thứ và tiết; tuần nghỉ tự bỏ buổi và bỏ nhắc; hạn, ghi chú gắn được với môn |
| Không mất dữ liệu | xóa nhầm khôi phục được trong 30 ngày; xuất ra tệp và nhập lại được |
| Ghi chú | nhãn tự thêm, gắn mốc, hộp ý tưởng |
| Màn Hôm nay | lịch trong ngày, cần làm, sắp đến hạn kèm số ngày còn lại |
| Đặt nhắc cho mục thêm trên web | thêm trên web, không mở app điện thoại, điện thoại vẫn nhắc. Độ trễ cho phép: chốt sau khi thử ở chặng 5 |

### P1, thuộc đợt 1; chậm thì cắt D trước
- A. Học bù, đổi giờ hoặc phòng riêng một buổi.
- B. Việc lặp theo tháng, năm.
- C. Báo trùng giờ: lùi ra sau đợt 1 (31/12).
- D. Nhắc buổi tối "mai có gì", kèm tối đa 3 việc chưa có ngày.
- Việc khó: bước đầu 10 phút, nút Bắt đầu, hoãn 2 lần thì hỏi kẹt gì.
- E. Mẫu ghi chú sau buổi dạy (chưa duyệt).

### P2, chưa làm nhưng chừa đường
Tiện ích cắm qua `provides` (xem `src/core/CONTRACT.md`): điểm danh, tính điểm, sổ dự án.

## Câu hỏi còn mở
| Câu hỏi | Ai trả lời | Chặn việc code? |
|---|---|---|
| Mục thêm trên web đẩy xuống điện thoại qua máy chủ nào (Vercel hay Supabase), độ trễ bao nhiêu? | kỹ thuật (mình thử) | chỉ chặn chặng 5 |
| Mục E có vào đợt 1 không? | bạn | không |
