# Bàn giao: app kế hoạch cá nhân
Cập nhật: 30/12/2026, chiều. Repo: GitHub riêng tư `ngq3076/ke-hoach-app`, nhánh `main`. Claude tự commit và đẩy lên; máy người dùng (`QlyCaNhan/ke-hoach-app/ke-hoach-app`) lấy bản mới bằng `git pull`.

Tổng kết đã làm, chờ duyệt, không làm: `docs/TONG-KET.md`.

## Mục tiêu
App web và Android quản lý lịch, nhắc hẹn, ghi chú, kế hoạch. Thêm tiện ích mới không sửa phần cũ.

## Đã chốt
- Người dùng duyệt mọi đề xuất ngày 29/12, trừ E và G: xem `docs/DECISIONS.md`.
- Trường là IUH (người dùng xác nhận 29/12). Quy chế cho F: https://pdt.iuh.edu.vn/quy-che-dao-tao.
- Bản cài Android dựng qua GitHub.

- Chia dự án thành phần, làm theo `docs/KHUNG-QUAN-LY.md`; thứ tự mới ở `docs/KE-HOACH-DOT-1.md` (duyệt 30/12).
- Preact thay React; repo công khai cho kho từ.

## Mới làm (30/12)
- Bấm thử khung: https://claude.ai/artifact/UC7ek7CqLsBKhzTgfHvfLH (riêng tư; cập nhật bằng `npm run xem`).
- Khung app `src/app/`: menu, 5 trang trống, chặn lỗi từng trang, đo dung lượng. Bước 1, chờ người dùng bấm thử.
- Khung quản lý: `docs/KHUNG-QUAN-LY.md`, bảng tự sinh `docs/BANG.md`, `scripts/pham-vi.mjs` và hook chặn sửa lan.
- Bản vẽ tách theo phần ở `docs/thiet-ke/chi-tiet/nguon/`; `Main.dc.html` nay là tệp dựng ra, không sửa tay. Phần logic bấm thử vẫn chung một tệp (`nguon/khung/logic.js`), bỏ đi khi có app thật.
- Kho từ nay ở repo công khai `ngq3076/dictionary` (bản chính, `bash dung.sh` dựng và kiểm). `noi-dung/kho-tu/` ở đây là bản lưu, đừng sửa.
- Đã rà lại cả hai bộ từ (30/12): chi tiết ở "Lịch sử" trong README của repo `dictionary`.
- Kho từ có thêm bộ chuyên ngành CNTT (917 từ, `build/it/`); câu ví dụ chỉ xuất tiếng Anh ở cả hai bộ.
- Tiện ích Từ vựng đổi thành **Học tiếng Anh**, hai mục (New Vocab, New IT Vocab). 5 màn bấm thử ở hàng cuối bảng giao diện, chờ duyệt.
- Toàn bộ giao diện vẽ lại theo `docs/thiet-ke/QUY-CHUAN.md` (gọn, không chữ giải thích). Kiểu chung ở `nguon/khung/kieu.mjs`, máy kiểm `scripts/kiem-giao-dien.mjs`, skill `giao-dien-gon`.
- Nhãn và mẫu checklist là danh sách tự thêm; bước, lời nhắc tới từng phút; màn mới Nhãn. Bốn chỗ giao diện còn thiếu, chờ duyệt: cuối `docs/DANH-GIA.md`.
- Bản thử nhắc hẹn: mã xong ở `ban-thu/nhac-hen/`, **chưa có bản cài**.
- Bảng bấm thử giao diện: https://claude.ai/artifact/PqcEo7o9A1sKE4ePd8Ypgj (riêng tư). Người dùng có tự lưu trên bảng: xem phiên bản trước khi đăng.

## Đang kẹt
GitHub Actions không khởi động: "recent account payments have failed or your spending limit needs to be increased" (hai lần chạy ngày 30/12). Người dùng tự xử lý ở GitHub, Settings, Billing & plans. Không mua hay đổi hộ.

## Còn lại
1. Người dùng bấm thử khung và duyệt bước 1.
2. Bước 2: `data` lưu trên máy, theo `src/core/data/README.md`. Sửa lõi nên trình cách làm trước khi viết.
3. Người dùng duyệt giao diện Lịch (tính năng đầu tiên). Màn học kỳ, môn, thùng rác, xuất dữ liệu chưa vẽ.
4. Hết kẹt GitHub: chạy lại "Bản thử nhắc hẹn", đưa người dùng link tải.
5. Khi rảnh: câu cho 4.838 cụm cấp A, B1 (repo `ngq3076/dictionary`, `build/cau-cum.vi.txt`); nhờ giảng viên soát 200 từ và bộ CNTT (AI soạn, chưa ai soát).

## Chạy và kiểm tra (đạt ngày 30/12)
- `npm run kiem`, `npm run build`; `node docs/thiet-ke/chi-tiet/thu-man-hinh.cjs`.
- Trong `ban-thu/nhac-hen` (Node 24): `npm test`, `npx tsc -p .`, `python3 thu/thu-giao-dien.py` (cần Chrome).

## Chưa kiểm chứng
- Phần Java của bản thử chưa từng biên dịch; nhắc hẹn chưa chạy trên máy ảo hay máy thật.
- Nhắc cho mục thêm trên web khi chưa mở app: cách làm và độ trễ chưa thử.
- Giấy phép nghĩa tiếng Việt của 2.206 từ: chỉ còn ở `noi-dung/kho-tu/data/` của repo riêng tư này, không có ở repo công khai.

## Chờ người dùng trả lời
- Duyệt giao diện? Web hiện trạng thái "điện thoại đã nhận" cho từng lời nhắc?
- Xóa bản lưu `noi-dung/kho-tu/` và nhánh `kho-tu` khỏi repo này không? (chỉ còn script đo `may-chu.mjs` đọc nó)
- E mẫu ghi chú sau buổi dạy có vào đợt nào không?
