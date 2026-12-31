# plan: Kế hoạch

## Mục đích
Mốc quan trọng được chia sẵn thành việc chuẩn bị và nhắc từng bước.

## Màn hình
Danh sách mốc và việc, chi tiết một mốc. Tạo mốc từ mẫu, sửa mẫu checklist.

## Dữ liệu
Bảng riêng: mẫu checklist (`plan_templates`). Mốc và việc nằm ở `data`.

## Luật
- Mốc chọn được môn; bấm vào môn thấy mọi hạn của môn đó.
- Mẫu là danh sách tự thêm, đổi tên, xóa; có sẵn Nộp bài, Thi, Buổi dạy. Luôn còn ít nhất một mẫu. Lúc tạo mốc, bấm + để lưu các bước đang soạn thành mẫu mới.
- Xóa hay sửa mẫu không đổi mốc đã tạo.
- Bước trong mẫu: số và đơn vị (phút, giờ, ngày), trước hoặc sau mốc; đơn vị ngày đặt được giờ riêng, trống thì theo giờ của mốc.
- Bước trong một mốc: chọn thẳng ngày và giờ. Bước tính theo phút, giờ vẫn đi theo khi dời giờ mốc.
- Mốc chưa có giờ vẫn lưu được; bước tính theo phút ghi "chưa có giờ" và chưa nhắc.
- Mốc trong ngày đếm theo giờ và phút.
- Mốc quá gần thì dồn các bước vào những ngày còn lại (đề xuất).
- Dời mốc thì các bước chưa xong dời theo (đề xuất).
- Việc khó: tách bước đầu 10 phút, nhắc có nút Bắt đầu; hoãn 2 lần thì hỏi kẹt gì (chặng 4, chưa vẽ).
- Xếp bước vào giờ trống là việc của đợt 2.

## Kiểm thử
Lùi phút qua nửa đêm; mốc chưa có giờ; bước sau mốc; hai mẫu trùng tên; mốc ngày mai; mốc ngay hôm nay; dời mốc sớm hơn; xóa mốc còn việc dở.

## Lịch sử
- 25/12/2026: tạo từ khung sườn đã duyệt.
- 29/12/2026: vẽ bản chi tiết.
- 30/12/2026: gắn mốc với môn.
- 30/12/2026: có trang trống trong khung app (`Trang.tsx`), chưa có tính năng.
- 30/12/2026: giao diện theo quy chuẩn gọn, bỏ chữ giải thích.
- 30/12/2026: mẫu tự thêm; bước tính tới phút, trước hoặc sau mốc.
- 31/12/2026: thêm bước đầu 10 phút cho việc khó.
- 31/12/2026: có mã: mốc, bước, mẫu; bước đầu 10 phút nằm ở tấm sửa việc.
