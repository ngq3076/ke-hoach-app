# Khung quản lý dự án
Duyệt 30/12/2026. **Mọi phiên làm việc, dù ở Claude, Claude Code hay công cụ khác, đều làm theo file này.** Đang làm tới đâu: `docs/BANG.md`.

## Ý chính
Dự án chia thành các phần. Mỗi việc thuộc một phần, và chỉ được đổi tệp của phần đó. Máy kiểm tra điều này lúc commit.

| Lớp | Là gì | Ở đâu | Sửa thì |
|---|---|---|---|
| 1. Khung | menu, chuyển trang, chặn lỗi | `src/app/` | không đụng tính năng nào |
| 2. Tính năng | Hôm nay, Lịch, Kế hoạch, Ghi chú, Học tiếng Anh... | `src/modules/<id>/` | chỉ sửa thư mục đó |
| 3. Dùng chung | dữ liệu, nhắc hẹn, màu chữ, tìm kiếm... | `src/core/<id>/` | **hỏi trước**, vì ảnh hưởng nhiều tính năng |
| 4. Nội dung | kho từ điển | repo `ngq3076/dictionary` (`noi-dung/kho-tu/` là bản lưu) | không đụng mã app |

Chiều gọi nhau: khung đọc danh sách đăng ký; tính năng gọi phần dùng chung; phần dùng chung không gọi tính năng; hai tính năng không gọi nhau.

**Giới hạn:** các tính năng vẫn dùng chung dữ liệu. Đổi bảng sự kiện thì phải thử lại Hôm nay, Lịch và Kế hoạch.

## Làm một việc
1. **Xác định phần.** Tìm trong `docs/BANG.md`. Không rõ thuộc phần nào thì hỏi người dùng.
2. **Đọc ít thôi:** `MODULE.md` hoặc `README.md` của phần đó. Tính năng thì thêm `src/core/CONTRACT.md`. Không mở phần khác.
   Có giao diện thì đọc `docs/thiet-ke/QUY-CHUAN.md`.
3. **Xem đang ở bước nào**, làm bước kế tiếp, không nhảy bước:

| Bước | Có gì khi xong | Trạng thái | Ai chốt |
|---|---|---|---|
| Đặc tả | `MODULE.md` đủ 6 mục | `planned` | người dùng duyệt |
| Thiết kế | màn trong `docs/thiet-ke/chi-tiet/nguon/<id>/` | `designed` | người dùng duyệt |
| Mã | chạy được trong khung, có test | `building` | máy kiểm |
| Thử thật | người dùng bấm thử, thử trên điện thoại | `live` | người dùng duyệt |

4. **Kiểm:** `node scripts/pham-vi.mjs <phần>` rồi `npm run kiem`.
5. **Ghi lại:** một dòng "Lịch sử" của phần đó; việc tiếp theo ở `docs/phan.json`; chạy `npm run bang`.
6. **Commit** `[<phần>] đã làm gì`. Mỗi lúc chỉ làm một tính năng, người dùng duyệt xong mới sang cái kế.

Các bước chi tiết: `docs/WORKFLOW.md`.

## Khi một việc cần đổi hai phần
- Tính năng cần thêm thứ ở phần dùng chung: dừng, nêu cần gì và tính năng nào bị ảnh hưởng, xin duyệt. Làm phần dùng chung trước, commit riêng, rồi quay lại.
- Hai tính năng cần chung một thứ: đưa xuống phần dùng chung.
- Bắt buộc phải đi cùng nhau: ghi đủ nhãn `[notes][data]`. Đổi cấu trúc cả dự án, đã được duyệt: `[toan-bo]`.

## Nhãn commit
Tên phần trong `docs/BANG.md`, cộng: `docs` (tài liệu), `quan-ly` (script và quy tắc), `hop-dong` (`CONTRACT.md`, `tien-ich.ts`), `toan-bo`. Git tự kiểm nhãn sau khi chạy `npm install` một lần; chưa chạy thì gọi `git config core.hooksPath .githooks`.

## Lệnh
| Lệnh | Để làm gì |
|---|---|
| `npm run dev` | mở app tại máy |
| `npm run kiem` | luật, kiểu dữ liệu, toàn bộ test |
| `node scripts/kiem-giao-dien.mjs` | giao diện có theo quy chuẩn không (đã nằm trong `npm run kiem`) |
| `npm run build` | dựng, đo dung lượng |
| `npm run xem` | ra một tệp HTML để người dùng bấm thử |
| `npm run bang` | cập nhật bảng tình trạng |
| `node scripts/pham-vi.mjs <phần>` | xem có sửa lan sang phần khác không |
| `node scripts/new-module.mjs <id> "<Tên>"` | tạo tính năng mới từ mẫu |
| `node docs/thiet-ke/chi-tiet/dung-khung.mjs` | dựng lại bản vẽ sau khi sửa `nguon/` |
