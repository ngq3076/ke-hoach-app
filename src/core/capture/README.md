# capture: ghi nhanh

## Luật
- Nút + có ở các màn chính.
- Một ô, một hay nhiều việc. Tách khi xuống dòng, hoặc ở dấu chấm có khoảng trắng sau; chừa chữ viết tắt ("tp. HCM"). Tách nhầm thì có nút gộp lại.
- Với từng việc: đọc loại (sự kiện, việc, mốc, ghi chú), tên, giờ, lời nhắc.
- Luôn cho xem và sửa trước khi lưu, hiện đủ thứ và ngày tháng ("Thứ Năm, 7/1/2027"), không ghi "mai".
- **Mơ hồ thì tô màu kèm chữ và để trống, không tự đoán.** Đọc sai mà im lặng là lỗi nặng nhất.
- Hiểu khoảng giờ ("8-9h", "8h đến 9h30") và thứ viết tắt ("t5", "cn").
- Vẫn nhập tay được từ đầu.
- Hiểu "20 phút nữa", "2 tiếng nữa" (tính từ lúc gõ), "nhắc trước 45 phút".
- Nhãn và mẫu chỉ điền khi câu có đúng tên người dùng đã đặt; không có thì để trống.
- Đợt 1 dùng luật viết sẵn, không gọi AI (đề xuất).

- Giờ từ 1 tới 6 mà không nói buổi ("3h") là mơ hồ: hỏi 03:00 hay 15:00. Từ 7 tới 12 hiểu là buổi sáng, trưa.
- Thứ trùng hôm nay, "thứ 6 tới", "cuối tuần", "mùng 5", hai ngày trong một câu: hỏi. "Thứ 5" không kèm gì là Thứ Năm gần nhất sắp tới.
- Chỉ có giờ: còn tới thì là hôm nay, đã qua thì hỏi. Bảo nhắc mà không có giờ thì hỏi giờ. Có giờ mà không nói gì về nhắc thì nhắc đúng giờ.
- "Hàng tuần", "mỗi thứ 2", "hàng tháng": cho chọn lặp hay chỉ một lần. Lặp hằng ngày chưa có.
- Việc có ô "10 phút đầu làm gì": điền thì thông báo có nút Bắt đầu.
- Hỏi kẹt gì: Khó bắt đầu (ghi bước 10 phút đầu), Hôm nay bận (sang mai), Chọn giờ khác, Không cần làm nữa (xóa, hoàn tác được).
- "Mai" viết hoa giữa câu hoặc đứng sau "chị", "cô", "gặp" là tên người.

| Tệp | Lo việc gì |
|---|---|
| `doc-cau.ts` | tách và đọc câu, hàm thuần, bài thử ở `doc-cau.test.ts` |
| `GhiNhanh.tsx` | nút tròn, ô ghi nhanh, tấm sửa một mục (`useSua`), tấm hỏi kẹt gì khi hoãn lần 2 |
| `ONhac.tsx` | các lần nhắc trước, Lịch dùng chung |
| `OSua.tsx`, `Tam.tsx`, `chu.ts` | các ô sửa; tấm trượt, dòng báo; viết mục thành chữ, kiểm đủ để lưu |

## Màn hình
`QuickCapture.dc.html`.

## Kiểm thử
"thứ 5 tuần sau 14h", "mai 7h", "cuối tuần", câu không có giờ, "9 giờ nữa" qua nửa đêm, "trước 14h30" không phải lời nhắc, câu gõ không dấu, "t5 8-9h lấy sách", "mai 19h họp. mua bút. t7 nộp bài", "8h30 họp ở tp. HCM", "tuần sau học bù" (không rõ ngày). Đạt khi 20 câu thật của người dùng ra đúng hoặc tô màu chỗ mơ hồ.

## Lịch sử
- 25/12/2026: tạo từ thiết kế đã duyệt.
- 30/12/2026: hiểu khoảng phút, giờ và lời nhắc trong câu; đoán nhãn tự thêm.
- 31/12/2026: một ô nhiều việc, không tự đoán, luôn hiện đủ ngày. Bản vẽ chưa theo: "t5 8-9h lấy sách" còn đọc sai mà báo chắc; sửa ở chặng 3.
- 31/12/2026: có mã. 40 câu thử đọc đúng hoặc hỏi lại; chưa thử với 20 câu thật của người dùng.
- 31/12/2026: ô 10 phút đầu, tấm hỏi kẹt gì.
- 31/12/2026: câu nói lặp thì chọn được lặp.
