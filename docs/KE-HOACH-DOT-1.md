# Kế hoạch làm đợt 1
Đã duyệt 29/12/2026. Chia theo chặng, chưa gắn ngày: chưa biết mỗi tuần bạn dành được bao nhiêu giờ để duyệt và thử.

**Người làm:** mình viết thiết kế và mã; bạn duyệt và thử trên điện thoại thật.

| Chặng | Mục tiêu | Gồm | Xong khi |
|---|---|---|---|
| 0 | Chốt phạm vi và giao diện | trả lời câu hỏi chặn; vẽ màn điện thoại và web | bạn duyệt |
| 1 | Nhắc được trên máy thật | khung app, một lời nhắc thử, thử đặt nhắc từ mục thêm trên web | nhắc nổ lúc app đóng và sau khi khởi động lại |
| 2 | Dữ liệu đi hai chiều | đăng nhập, `data`, đồng bộ, thùng rác, xuất dữ liệu | sửa trên web, điện thoại thấy |
| 3 | Xem và thêm lịch | học kỳ, môn, `calendar`, `today` | các tình huống kiểm thử trong `MODULE.md` qua |
| 4 | Chuẩn bị trước mốc | `plan`, `capture` | mốc sinh đủ bước và lời nhắc |
| 5 | Ghi chú và hoàn thiện | `notes`, `search`, `tools` | đạt mục tiêu trong PRD, bắt đầu 2 tuần dùng thật |

Chặng 1 đi trước vì nhắc hẹn là rủi ro lớn nhất.

Đã duyệt 30/12: tách chặng 1 làm hai, làm 1a trước.
- 1a: bản tối giản, một màn, đặt giờ, tắt app, xem có báo không. Không đăng nhập, không máy chủ. Mã ở `ban-thu/nhac-hen/`.
- 1b: đường gửi thử tối thiểu từ web sang điện thoại. Đồng bộ đầy đủ đến chặng 2 mới có, nên thiếu 1b thì chưa thử được nhắc cho mục thêm trên web.

Trước chặng 2: tạo khóa ký cố định cho app thật, cất ở GitHub Secrets và một bản riêng ngoài GitHub. Mất khóa là phải gỡ app cài lại.

## Cắt gì nếu chậm
Bỏ D, C trước. A và B giữ vì đổi cách lưu dữ liệu.

## Xong một chặng
`node scripts/check.mjs` qua; test qua và chạy lại vẫn qua; ghi "Lịch sử"; commit; bạn thử phần chạm được.
