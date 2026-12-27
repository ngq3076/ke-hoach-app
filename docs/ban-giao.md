# Bàn giao: app kế hoạch cá nhân
Cập nhật: 27/12/2026. Nhánh và commit: `main`, xem `git log`. Repo chỉ có ở máy làm việc trên cloud, chưa có remote.

Tổng kết đã làm, chờ duyệt, không làm: `docs/TONG-KET.md`.

## Mục tiêu
App web và Android quản lý lịch, nhắc hẹn, ghi chú, kế hoạch. Thêm tiện ích mới không sửa phần cũ.

## Đã chốt
- Đã duyệt: báo cáo thiết kế, site map, user flow, khung sườn, phạm vi đợt 1 (`docs/DECISIONS.md`).

## Mới làm (nháp, chờ duyệt)
- Theo skill product: `docs/PRD-dot-1.md`, `docs/ROADMAP.md`, `docs/KE-HOACH-DOT-1.md`.

- Đã chép báo cáo và khung sườn vào `docs/thiet-ke/` để dùng ở tài khoản khác (link claude.ai cũ sẽ không mở được). Muốn xem, sửa trên bảng thì dựng bảng mới từ `man-hinh/`.

## Còn lại
1. Người dùng trả lời câu hỏi chặn bên dưới. Xong khi PRD và `DECISIONS.md` ghi câu trả lời.
2. Vẽ giao diện chi tiết đợt 1 trên bảng khung sườn. Xong khi bấm thử được 5 việc: ghi một hạn, xem lịch dạy, lập checklist, hoãn một nhắc, thêm ghi chú.
3. Duyệt giao diện rồi mới viết mã, theo chặng trong `KE-HOACH-DOT-1.md`.
4. Đặt repo vào nơi người dùng chọn. Xong khi `node scripts/check.mjs` chạy được ở đó.

## Chạy và kiểm tra
- `node scripts/check.mjs`: đạt, 6 tiện ích (27/12).
- `node src/modules/vocab/build/check-data.mjs`: đạt, 8140 từ, 64 gói (27/12).
- Chưa có mã app nên chưa có lệnh chạy hay test app.

## Chưa kiểm chứng
- Nhắc hẹn, thông báo từ vựng trên điện thoại thật; phát âm; tải gói từ Supabase Storage.
- Nghĩa tiếng Việt lấy từ từ điển chưa rõ giấy phép (`src/modules/vocab/build/SOURCES.md`): nếu đưa lên GitHub thì để riêng tư.
- Persona và empathy map là giả định.

## Chờ người dùng trả lời
Chặn việc số 2:
- Đặt nhắc cho mục thêm trên web vào đợt 1? (đề xuất có; hiện điện thoại chỉ đặt nhắc khi app đồng bộ)
- A học bù, đổi một buổi; B lặp theo tháng/năm; C báo trùng giờ; D nhắc tối "mai có gì": vào đợt 1? (đề xuất cả bốn; A, B đổi cách lưu dữ liệu). E ghi chú sau buổi dạy cũng đang chờ.
- Đăng nhập Google hay email? (đề xuất Google)

Không chặn:
- Từ vựng: duyệt đặc tả? chọn tính năng nào (đề xuất 1 đến 4)? làm sau nhắc hẹn? tải theo gói (đề xuất) hay gói sẵn?
- Tiện ích sau: F điểm danh môn, G tính điểm, H sổ dự án. Quy chế IUH: https://pdt.iuh.edu.vn/quy-che-dao-tao (từng môn đối chiếu đề cương).
- Lịch xem theo tháng? (đề xuất chỉ tuần, ngày)
- Sửa cùng mục trên 2 máy giữ bản sửa sau? (đề xuất có)
- Đặt repo ở đâu: thư mục trên máy hay GitHub riêng tư?
- Bộ quy tắc còn muốn đổi gì không?
