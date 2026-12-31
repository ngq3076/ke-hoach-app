# Bàn giao: app kế hoạch cá nhân
Cập nhật: 31/12/2026, trưa. Repo: GitHub công khai `ngq3076/ke-hoach-app`, nhánh `main`. Claude tự commit và đẩy lên; máy người dùng (`QlyCaNhan/ke-hoach-app/ke-hoach-app`) lấy bản mới bằng `git pull`.

Repo công khai: không đưa khóa, lịch thật hay chuyện riêng lên.

## Mục tiêu
App trị lười, trì hoãn và ghi chú lộn xộn, trên web và Android. Người dùng xài trước, sau chia cho người giống mình.

## Đang ở đâu
- Đợt 1 theo 5 chặng (`docs/KE-HOACH-DOT-1.md`). **Chặng 1, học từ: đã có mã**, chạy trong bản cài thử `ban-thu/nhac-hen/`. Chưa ai dùng trên điện thoại thật.
- Bốn phần kia của app (Hôm nay, Lịch, Kế hoạch, Ghi chú) vẫn là trang trống.
- Kho từ (repo `ngq3076/dictionary`) đủ dùng. `noi-dung/kho-tu/` ở đây là bản lưu, đừng sửa, đừng xóa.
- Nhắc hẹn: qua máy ảo trừ tình huống hẹn rơi lúc máy tắt. Kết quả: `ban-thu/nhac-hen/README.md`.

## Mới đổi (31/12), đủ ở `docs/DECISIONS.md`
- Người dùng học để luyện, không thi: từ gợi ý theo số lượng, mức, chủ đề họ chọn; lúc rảnh vào học dồn theo chủ đề.
- Từ ôn xen từ mới trong các giờ nhắc, từ ôn che nghĩa.
- Tắt app là tắt hẳn, chỉ còn thông báo. Thông báo tối đa hai nút.
- Bỏ `DANH-GIA.md`; `TONG-KET.md` chỉ còn việc quyết không làm.

## Việc tiếp theo
1. Người dùng cài bản thử, dùng 7 ngày, rồi mở màn Đo nhắc bấm "Chép kết quả" và dán vào chat.
2. Đọc số lần bấm: từ 14 thì làm widget và minigame; dưới 7 thì bàn lại cách nhắc; ở giữa thì chỉnh giờ, nội dung và thử thêm một tuần.
3. Trước khi làm app thật trên Android: trình cách lưu trên máy (`src/core/data/`) và cách giữ khóa ký.

## Bảng bấm thử (riêng tư)
- Giao diện: https://claude.ai/artifact/PqcEo7o9A1sKE4ePd8Ypgj. Người dùng có tự lưu trên bảng: xem phiên bản trước khi ghi.
- Khung app: https://claude.ai/artifact/UC7ek7CqLsBKhzTgfHvfLH, cập nhật bằng `npm run xem`.

## Chạy và kiểm tra (đạt ngày 31/12)
- `npm run kiem`; `node docs/thiet-ke/chi-tiet/thu-man-hinh.cjs`.
- Trong `ban-thu/nhac-hen` (Node 24, cần `npm install` cả ở thư mục gốc): `npm test`, `npx tsc -p .`, `python3 thu/thu-giao-dien.py` (cần Chrome).

## Chưa kiểm chứng
- Chưa có gì chạy trên điện thoại thật.
- Thông báo nổi mà không kêu: đã viết, chưa thấy trên máy thật. Widget, nút bấm không mở app: mới là đặc tả.
- Bản Android chưa có giọng đọc; lần đầu mở phải có mạng.
- Nhắc cho mục thêm trên web khi chưa mở app: để chặng 5.
- Bộ CNTT và 200 từ thường do AI soạn, chưa có người soát.

## Chờ người dùng trả lời
- Ngữ pháp: chỉ cần phần nằm trong từng từ, hay muốn thêm bài riêng theo chủ điểm?
- Cho bản cài thử lên mục Releases công khai để tải thẳng bằng điện thoại?
- Vercel: đề xuất chỉ dùng ở chặng 5, để đẩy mục thêm trên web. Lý do ở `docs/TOI-UU.md` mục 4.
- Chép skill `quan-ly-qlcn` vào `.claude/skills/`? Bốn chỗ giao diện ở `docs/ROADMAP.md` mục Later. Web hiện "điện thoại đã nhận"? E mẫu ghi chú sau buổi dạy vào đợt nào?
