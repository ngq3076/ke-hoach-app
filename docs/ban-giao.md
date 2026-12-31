# Bàn giao: app kế hoạch cá nhân
Cập nhật: 31/12/2026, trưa. Repo: GitHub công khai `ngq3076/ke-hoach-app`, nhánh `main`. Claude tự commit và đẩy lên; máy người dùng (`QlyCaNhan/ke-hoach-app/ke-hoach-app`) lấy bản mới bằng `git pull`.

Repo công khai: không đưa khóa, lịch thật hay chuyện riêng lên.

## Mục tiêu
App trị lười, trì hoãn và ghi chú lộn xộn, trên web và Android. Người dùng xài trước, sau chia cho người giống mình.

## Đang ở đâu
- App mới có khung với 5 trang trống. **Chưa tính năng nào chạy.**
- Đợt 1 theo 5 chặng, duyệt 31/12: `docs/KE-HOACH-DOT-1.md`. Đang chuẩn bị **chặng 1, màn học từ**.
- Kho từ (repo `ngq3076/dictionary`) đủ dùng cho chặng 1. `noi-dung/kho-tu/` ở đây là bản lưu, đừng sửa, đừng xóa.
- Nhắc hẹn: có bản cài, qua máy ảo trừ tình huống hẹn rơi lúc máy tắt. Kết quả: `ban-thu/nhac-hen/README.md`.

## Mới đổi (31/12), đủ ở `docs/DECISIONS.md`
- Học từ, widget, thông báo nổi, minigame lên đầu; báo trùng giờ ra sau đợt 1.
- Tắt app là tắt hẳn, chỉ còn thông báo và widget. Thông báo tối đa hai nút.
- Giờ nhắc trong ngày tự đặt; số từ, mức, chủ đề tự chọn cho từng mục.
- Bản vẽ: màn cài đặt từ có danh sách giờ nhắc; thông báo việc còn Xong, Hoãn.

## Việc tiếp theo
1. Người dùng thử nhắc hẹn trên điện thoại thật, theo `ban-thu/nhac-hen/README.md`. Cần có kết quả trước chặng 2.
2. Vẽ minigame, rồi người dùng duyệt một lần cả 5 màn Học tiếng Anh.
3. Trình cách lưu trên máy (`src/core/data/`, sửa lõi nên phải duyệt) và cách giữ khóa ký bản cài.
4. Viết mã chặng 1.

## Bảng bấm thử (riêng tư)
- Giao diện: https://claude.ai/artifact/PqcEo7o9A1sKE4ePd8Ypgj. Người dùng có tự lưu trên bảng: xem phiên bản trước khi ghi.
- Khung app: https://claude.ai/artifact/UC7ek7CqLsBKhzTgfHvfLH, cập nhật bằng `npm run xem`.

## Chạy và kiểm tra (đạt ngày 31/12)
- `npm run kiem`; `node docs/thiet-ke/chi-tiet/thu-man-hinh.cjs`.
- Trong `ban-thu/nhac-hen` (Node 24): `npm test`, `npx tsc -p .`, `python3 thu/thu-giao-dien.py` (cần Chrome). Lần này không chạy vì không đổi mã.

## Chưa kiểm chứng
- Chưa có gì chạy trên điện thoại thật.
- Widget, nút bấm không mở app, thông báo nổi mà không kêu: mới là đặc tả.
- Nhắc cho mục thêm trên web khi chưa mở app: để chặng 5.
- Bộ CNTT và 200 từ thường do AI soạn, chưa có người soát.

## Chờ người dùng trả lời
- Vercel: đề xuất chỉ dùng ở chặng 5, để đẩy mục thêm trên web. Lý do ở `docs/TOI-UU.md` mục 4.
- Tách bước phát hành khỏi kết quả máy ảo, để bản cài thử lên được mục Releases?
- Gộp `docs/TONG-KET.md` vào `docs/ROADMAP.md`? Chép skill `quan-ly-qlcn` vào `.claude/skills/`?
- Bốn chỗ giao diện còn thiếu: cuối `docs/DANH-GIA.md`. Web hiện "điện thoại đã nhận" cho từng lời nhắc? E mẫu ghi chú sau buổi dạy vào đợt nào?
