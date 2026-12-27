---
name: "ban-giao"
description: "Dùng khi người dùng nói \"bàn giao\", \"mai làm tiếp\" hay \"sắp hết quota\" để ghi lại tình trạng dự án, hoặc nói \"tiếp tục\" ở đầu phiên mới để làm tiếp mà không quét lại dự án."
---

# Bàn giao và làm tiếp

File mặc định là `docs/ban-giao.md` trong thư mục dự án. Dự án đã có file cùng việc dưới tên khác (`HANDOFF.md`, `TIEP_TUC.md`, `PROJECT_STATUS.md`) thì dùng file đó, không tạo thêm.

## Khi người dùng muốn dừng

1. Gom thông tin từ phiên này và từ `git status`, `git diff --stat`, `git log -5 --oneline`. Không đọc lại cả dự án.
2. Ghi đè file bàn giao theo mẫu dưới, tối đa 60 dòng. Mục nào trống thì bỏ.
3. Còn thay đổi chưa commit thì hỏi có commit luôn không. Không tự commit.
4. Không ghi mật khẩu, mã PIN, token hay khóa. Chỉ ghi tên biến và nơi đặt nó.
5. Trong chat không có thư mục dự án thì tạo file rồi gửi cho người dùng.

```markdown
# Bàn giao: tên dự án
Cập nhật: ngày giờ. Nhánh và commit: ...

## Mục tiêu
Một hai câu.

## Đã chốt
- Quyết định, kèm lý do ngắn.

## Đã thử và bỏ
- Cách nào, vì sao bỏ.

## Còn lại
1. Việc tiếp theo: làm gì, ở file nào, thế nào là xong.
2. ...

## Chạy và kiểm tra
- Lệnh chạy, lệnh test, kết quả lần chạy gần nhất.

## Chưa kiểm chứng
- Phần chưa thử thật, ví dụ điện thoại, camera, bản trên mạng.

## Chờ người dùng trả lời
- Câu hỏi còn treo.
```

Trả lời trong 3 dòng: đã ghi ở đâu, việc tiếp theo là gì, và nhắc rằng ở phiên mới chỉ cần gõ "Tiếp tục".

## Khi người dùng nói "tiếp tục" ở phiên mới

1. Mở file bàn giao trước tiên. Chỉ đọc thêm những file mà việc số 1 trong "Còn lại" nhắc tới.
2. So với `git log -1` và `git status`. Code đã đổi sau lần bàn giao thì nói ra chỗ lệch trước khi làm.
3. "Chờ người dùng trả lời" có câu chặn việc số 1 thì hỏi câu đó trước.
4. Nói lại trong 3 dòng: đang ở đâu, sắp làm gì. Rồi làm việc số 1 luôn.
5. Không thấy file bàn giao thì nói vậy và hỏi là dự án nào. Đừng quét cả ổ đĩa.

"Tiếp tục" ở giữa một cuộc trò chuyện chỉ có nghĩa là làm nốt việc đang dở, không cần skill này.