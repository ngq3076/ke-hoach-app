# Bàn giao: app kế hoạch cá nhân
Cập nhật: 30/12/2026, chiều. Repo: GitHub riêng tư `ngq3076/ke-hoach-app`, nhánh `main`. Claude tự commit và đẩy lên; máy người dùng (`QlyCaNhan/ke-hoach-app/ke-hoach-app`) lấy bản mới bằng `git pull`.

Tổng kết đã làm, chờ duyệt, không làm: `docs/TONG-KET.md`.

## Mục tiêu
App web và Android quản lý lịch, nhắc hẹn, ghi chú, kế hoạch. Thêm tiện ích mới không sửa phần cũ.

## Đã chốt
- Người dùng duyệt mọi đề xuất ngày 29/12, trừ E và G: xem `docs/DECISIONS.md`.
- Trường là IUH (người dùng xác nhận 29/12). Quy chế cho F: https://pdt.iuh.edu.vn/quy-che-dao-tao.
- Bản cài Android dựng qua GitHub.

## Mới làm (30/12, đã duyệt 5 việc trong `docs/DANH-GIA.md`)
- Bản thử nhắc hẹn: mã ở `ban-thu/nhac-hen/`, cách cài và thử ở README cùng chỗ. **Chưa có bản cài.**
- Đặc tả lõi: đồng bộ bằng `rev`, dấu xóa và thùng rác, sao lưu, học kỳ và môn, đăng nhập Google gốc. Chưa có mã.
- Từ vựng cấp A, B1 làm sâu, thêm 208 từ Lập trình web. Dừng soạn B2, C. Chi tiết: `src/modules/vocab/MODULE.md`.
- Bảng bấm thử giao diện: https://claude.ai/artifact/PqcEo7o9A1sKE4ePd8Ypgj (riêng tư). Người dùng có tự lưu trên bảng: xem phiên bản trước khi đăng.
- Chỉ sửa `Main.dc.html` rồi chạy `dung-khung.mjs`; riêng màn từ vựng chạy `dung-tu-vung.mjs`.
- Phiên chạy nền chiều 30/12 (máy người dùng tắt): đối chiếu tra dạng biến đổi với MorphyNet và SCOWL (`build/doi-chieu-dang.mjs`), sửa khóa hỏng lay, lain, read, thêm 47 dạng, chặn khoảng 630 gợi ý sai; thêm câu cho 551 cụm hay dùng. Đã xuất lại kho lên nhánh `kho-tu`.

## Đang kẹt
GitHub Actions không khởi động: "recent account payments have failed or your spending limit needs to be increased" (hai lần chạy ngày 30/12). Người dùng tự xử lý ở GitHub, Settings, Billing & plans. Không mua hay đổi hộ.

## Còn lại
1. Hết kẹt thì chạy lại workflow "Bản thử nhắc hẹn", xem kết quả máy ảo, sửa lỗi, đưa người dùng link tải. Xong khi nhắc nổ trên điện thoại thật lúc app đóng và sau khi khởi động lại.
2. Người dùng bấm thử 5 việc trên bảng rồi duyệt giao diện. Màn học kỳ, môn, thùng rác, xuất dữ liệu chưa vẽ.
3. Viết mã theo chặng trong `docs/KE-HOACH-DOT-1.md`.
4. Từ vựng, khi rảnh: câu cho 5.085 cụm cấp A, B1 còn thiếu (`build/cau-cum.vi.txt`; danh sách: `node build/build-links.mjs --src <nguồn> --thieu-cau <tệp>`, cột cuối là độ hay gặp); nhờ giảng viên soát 200 từ.

## Chạy và kiểm tra (đều đạt ngày 30/12)
- `node scripts/check.mjs`; `node docs/thiet-ke/chi-tiet/thu-man-hinh.cjs`; `node src/modules/vocab/build/check-data.mjs`.
- Đối chiếu tra từ: `node src/modules/vocab/build/doi-chieu-dang.mjs --src <nguồn>` (nguồn tải bằng `fetch-sources.sh`, nay có thêm SCOWL).
- Phiên chạy nền 30/12 chạy lại được: `check.mjs`, `check-data.mjs`, `npm test` và `npx tsc` trong `ban-thu/nhac-hen` (Node 22). Không chạy được `thu-giao-dien.py` (môi trường cloud không có Chrome, Playwright); không dựng được bản cài (cloud chặn tải Android SDK).
- Trong `ban-thu/nhac-hen` (Node 24): `npm test`, `npx tsc -p .`, `python3 thu/thu-giao-dien.py` (plugin giả, chạy trong Chrome).

## Chưa kiểm chứng
- Phần Java của bản thử chưa từng biên dịch; nhắc hẹn chưa chạy trên máy ảo hay máy thật.
- Nhắc cho mục thêm trên web khi chưa mở app: cách làm và độ trễ chưa thử.
- Giấy phép nghĩa tiếng Việt (`src/modules/vocab/build/SOURCES.md`): repo để riêng tư.

## Chờ người dùng trả lời
- Tạo repo công khai cho kho từ? Dùng Preact thay React? (`docs/TOI-UU.md`)
- Duyệt giao diện? Web hiện trạng thái "điện thoại đã nhận" cho từng lời nhắc?
- E mẫu ghi chú sau buổi dạy có vào đợt nào không?
