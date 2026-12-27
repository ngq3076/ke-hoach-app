# Bàn giao: app kế hoạch cá nhân
Cập nhật: 27/12/2026. Nhánh và commit: chưa tạo repo.

## Mục tiêu
App web và Android quản lý lịch, nhắc hẹn, ghi chú, kế hoạch. Thêm tiện ích mới không sửa phần cũ.

## Đã chốt
- Đã duyệt: báo cáo thiết kế, site map, user flow, khung sườn, phạm vi đợt 1.
- Chi tiết từng quyết định ở `docs/DECISIONS.md`.

## Đang chờ duyệt: tiện ích "Từ vựng hôm nay"
- Đặc tả: `src/modules/vocab/MODULE.md`. Màn: các khung `Vocab*` trên bảng khung sườn.
- Kho từ đã dựng: `src/modules/vocab/data/` (8.140 từ, 64 gói, từ nào cũng có ví dụ). Chưa viết mã app.
- Đề xuất thêm 8 tính năng: mục "Đề xuất thêm" trong `MODULE.md`, màn `VocabReview`, `VocabSearch`, `VocabDrip`.

## Gợi ý thêm (chờ người dùng chọn, chưa đưa vào đặc tả)
- Lỗ hổng đợt 1: mục thêm trên web chỉ được đặt nhắc khi app điện thoại đồng bộ. Cần đồng bộ nền hoặc push.
- Đợt 1: học bù và đổi giờ/phòng một buổi; việc lặp theo tháng/năm; báo trùng giờ; nhắc tối "ngày mai có gì"; ghi chú sau buổi dạy.
- Tiện ích sau: điểm danh môn (IUH: nghỉ có phép quá 20% số tiết thì giảng viên quyết định cho thi hay không); tính điểm (lý thuyết: 20/30/50); sổ dự án.
- Nguồn quy chế: https://pdt.iuh.edu.vn/quy-che-dao-tao (xem 27/12/2026; từng môn đối chiếu đề cương).

## Còn lại
1. Người dùng duyệt đặc tả, màn Từ vựng và chọn tính năng đề xuất. Xong khi đã đưa phần được chọn vào `MODULE.md` (mục Luật) và ghi `docs/DECISIONS.md`.
2. Người dùng duyệt bộ quy tắc (`CLAUDE.md`, `docs/WORKFLOW.md`) nếu còn muốn đổi.
3. Đặt dự án vào nơi người dùng chọn. Xong khi `node scripts/check.mjs` chạy được ở đó.
4. Vẽ giao diện chi tiết đợt 1 trên bảng khung sườn. Xong khi bấm thử được 5 việc: ghi một hạn, xem lịch dạy, lập checklist, hoãn một nhắc, thêm ghi chú.
5. Duyệt giao diện rồi mới viết mã đợt 1. Mã Từ vựng viết sau khi nhắc hẹn chạy (đề xuất).

## Chạy và kiểm tra
- `node scripts/check.mjs` (cả dự án) hoặc `node scripts/check.mjs <id>`.
- Kho từ: `node src/modules/vocab/build/check-data.mjs`. Dựng lại: xem `MODULE.md` mục "Kiểm thử".
- Lần chạy gần nhất (27/12): đạt, 6 tiện ích; kho từ đạt.
- Chưa có mã app nên chưa có lệnh chạy hay test app.

## Chưa kiểm chứng
- Nhắc hẹn và thông báo từ vựng trên điện thoại thật, lúc app đã đóng.
- Đọc phát âm trên máy thật; tải gói từ Supabase Storage.
- Nghĩa tiếng Việt lấy từ từ điển chưa rõ giấy phép (`src/modules/vocab/build/SOURCES.md`).
- Persona và empathy map vẫn là giả định; 6 câu tự phỏng vấn trong báo cáo chưa trả lời.

## Chờ người dùng trả lời
- Từ vựng: chọn tính năng đề xuất nào? (đề xuất: số 1 đến 4)
- Từ vựng: duyệt đặc tả chưa? Làm cuối đợt 1 hay sau đợt 1? (đề xuất: cuối đợt 1, sau nhắc hẹn)
- Kho từ: tải theo gói (đề xuất) hay gói sẵn cả kho vào app (nặng thêm khoảng 0,8 MB)?
- Đặt dự án ở đâu: thư mục trên máy hay repo GitHub riêng?
- Lịch đợt 1 có xem theo tháng không? (đề xuất: chỉ tuần và ngày)
- Đăng nhập bằng Google hay email? (đề xuất Google)
- Sửa cùng một mục trên 2 máy thì giữ bản sửa sau? (đề xuất có)
