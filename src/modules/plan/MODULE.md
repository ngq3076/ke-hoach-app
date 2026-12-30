# plan: Kế hoạch

## Mục đích
Mốc quan trọng được chia sẵn thành việc chuẩn bị và nhắc từng bước.

## Màn hình
Danh sách mốc và việc, chi tiết một mốc. Tạo mốc từ mẫu, sửa mẫu checklist.

## Dữ liệu
Bảng riêng: mẫu checklist (`plan_templates`). Mốc và việc nằm ở `data`.

## Luật
- Mốc chọn được môn; bấm vào môn thấy mọi hạn của môn đó.
- 3 mẫu: nộp bài, thi, buổi dạy. Sửa được từng bước và ngày.
- Bước tính lùi từ ngày của mốc (T-6 đến T).
- Mốc quá gần thì dồn các bước vào những ngày còn lại (đề xuất).
- Dời mốc thì các bước chưa xong dời theo (đề xuất).
- Xếp bước vào giờ trống là việc của đợt 2.

## Kiểm thử
Mốc ngày mai; mốc ngay hôm nay; dời mốc sớm hơn; xóa mốc còn việc dở.

## Lịch sử
- 25/12/2026: tạo từ khung sườn đã duyệt.
- 29/12/2026: vẽ bản chi tiết.
- 30/12/2026: gắn mốc với môn.
- 30/12/2026: có trang trống trong khung app (`Trang.tsx`), chưa có tính năng.
- 30/12/2026: giao diện theo quy chuẩn gọn, bỏ chữ giải thích.
