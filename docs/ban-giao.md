# Bàn giao: app kế hoạch cá nhân
Cập nhật: 29/12/2026. Repo nằm trên máy người dùng (`QlyCaNhan/ke-hoach-app/ke-hoach-app`), chưa có remote. Nhánh `main`, xem `git log`.

Tổng kết đã làm, chờ duyệt, không làm: `docs/TONG-KET.md`.

## Mục tiêu
App web và Android quản lý lịch, nhắc hẹn, ghi chú, kế hoạch. Thêm tiện ích mới không sửa phần cũ.

## Đã chốt
- Người dùng duyệt mọi đề xuất ngày 29/12, trừ E và G: xem `docs/DECISIONS.md`.
- Trường là IUH (người dùng xác nhận 29/12). Quy chế cho F: https://pdt.iuh.edu.vn/quy-che-dao-tao.
- Bản cài Android dựng qua GitHub.

## Mới làm
- Giao diện chi tiết đợt 1: `docs/thiet-ke/chi-tiet/`, 18 khung, chờ duyệt. Bảng bấm thử: https://claude.ai/artifact/PqcEo7o9A1sKE4ePd8Ypgj (riêng tư).
- Chỉ sửa `Main.dc.html`, rồi chạy `dung-khung.mjs` để dựng lại các khung khác và bản web.

## Còn lại
1. Người dùng bấm thử 5 việc: ghi một hạn, xem lịch dạy, lập checklist, hoãn một nhắc, thêm ghi chú. Xong khi giao diện được duyệt và ghi vào `DECISIONS.md`.
2. Bản thử nhắc hẹn tối giản (chặng 1a trong `KE-HOACH-DOT-1.md`). Chỉ viết mã khi được duyệt. Xong khi nhắc nổ trên điện thoại thật lúc app đóng và sau khi khởi động lại.
3. Người dùng nối tài khoản GitHub vào Claude và tạo repo riêng tư (chặn việc 2: bản cài dựng ở đó). Xong khi đẩy được `main` và `node scripts/check.mjs` chạy được ở đó.
4. Viết mã theo chặng trong `KE-HOACH-DOT-1.md`.

## Chạy và kiểm tra
- `node scripts/check.mjs`: đạt, 6 tiện ích (29/12, chạy trên bản chép).
- `node docs/thiet-ke/chi-tiet/thu-man-hinh.cjs`: đạt (29/12). Thử logic bản mẫu, không phải app.
- `node src/modules/vocab/build/check-data.mjs`: đạt, 8140 từ, 64 gói (27/12, chưa chạy lại).
- Chưa có mã app nên chưa có lệnh chạy hay test app.

## Chưa kiểm chứng
- Nhắc hẹn, thông báo, phát âm, tải gói trên điện thoại thật.
- Nhắc cho mục thêm trên web khi chưa mở app: cách làm và độ trễ chưa thử.
- Môi trường cloud ngày 29/12 không tải được Android SDK, nên bản cài dựng bằng GitHub Actions; chưa thử.
- Giấy phép nghĩa tiếng Việt (`src/modules/vocab/build/SOURCES.md`): repo để riêng tư.
- Persona và empathy map là giả định; người dùng định ghi lịch thật một tuần.

## Chờ người dùng trả lời
- Duyệt giao diện? Có cho làm bản thử nhắc hẹn (1a) ngay không?
- Web hiện trạng thái "điện thoại đã nhận" cho từng lời nhắc? (đề xuất có, đã vẽ)
- E mẫu ghi chú sau buổi dạy có vào đợt nào không?
