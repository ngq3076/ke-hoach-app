# Tổng kết đến 27/12/2026
Bản đồ tra nhanh. Việc tiếp theo và câu hỏi đang treo: `ban-giao.md`.

## Đã làm
| Việc | Ở đâu |
|---|---|
| Đọc tài liệu thiết kế, so app tương tự, persona, site map, user flow | `thiet-ke/bao-cao.md`, `thiet-ke/so-do.md` |
| Khung sườn 22 màn (web, Android, Từ vựng) | `thiet-ke/man-hinh/` |
| Bộ quy tắc, cấu trúc module, script kiểm tra | `../CLAUDE.md`, `WORKFLOW.md`, `../scripts/` |
| Đặc tả đợt 1 theo từng phần | `../src/core/`, `../src/modules/` |
| Kho từ 8.140 từ, 64 gói; đặc tả Từ vựng | `../src/modules/vocab/` |
| PRD, lộ trình, kế hoạch đợt 1 (nháp) | `PRD-dot-1.md`, `ROADMAP.md`, `KE-HOACH-DOT-1.md` |

Chưa có dòng mã app nào.

## Đã duyệt
Báo cáo thiết kế, site map, user flow, khung sườn đầu, phạm vi đợt 1: `DECISIONS.md`.

## Chờ duyệt
| Việc | Mình đề xuất |
|---|---|
| Đặt nhắc cho mục thêm trên web | đưa vào đợt 1 |
| A học bù, đổi một buổi; B lặp tháng, năm; C báo trùng giờ; D nhắc tối "mai có gì" | đưa vào đợt 1 |
| E mẫu ghi chú sau buổi dạy | chưa đề xuất đợt |
| F điểm danh, G tính điểm, H sổ dự án | sau đợt 1, F trước |
| Đặc tả và màn Từ vựng; 8 tính năng thêm (bảng trong `MODULE.md`) | duyệt; lấy số 1 đến 4; làm sau nhắc hẹn |
| PRD, lộ trình, kế hoạch đợt 1 | xem rồi duyệt |
| Bộ quy tắc (đã gửi, chưa thấy bạn duyệt rõ) | duyệt |
| Đăng nhập; xem lịch theo tháng; sửa trùng trên 2 máy | Google; chưa cần; giữ bản sửa sau |
| Cách tải kho từ; nơi đặt repo | theo gói; GitHub riêng tư |

G lệch với báo cáo đã duyệt (ghi "tính điểm GPA" ở mục chưa làm): muốn làm thì ghi quyết định thay thế.

## Dự định (sau khi duyệt)
1. Vẽ chi tiết đợt 1.
2. Viết mã theo chặng 1 đến 5 (`KE-HOACH-DOT-1.md`), dùng thật 2 tuần.
3. Từ vựng; đợt 2 (ảnh thời khóa biểu, thông báo, tự xếp lịch); đợt 3 (lộ trình học).
4. Để sau: Google Calendar, tổng kết tuần, Pomodoro, widget, quiz.

## Quyết định không làm, hoặc chưa làm
| Việc | Vì sao | Ai quyết |
|---|---|---|
| Nhắc trên web ở đợt 1 | web để xem và sửa | bạn đã duyệt |
| AI tự chạy | chỉ gọi khi bấm, giữ được phí | bạn đã duyệt |
| Chia sẻ nhóm, GPA, iOS | ngoài phạm vi trong báo cáo; báo cáo không ghi lý do riêng | bạn đã duyệt cùng báo cáo |
| Bảng xếp hạng, chuỗi ngày bắt buộc (Từ vựng) | không nên có | mình khuyên |
| AI sinh ví dụ hằng ngày | tốn phí, kho đã đủ ví dụ | mình khuyên |
| Tệp âm thanh phát âm | dùng giọng có sẵn trên máy cho nhẹ | đề xuất trong đặc tả |
| Quản lý chi tiêu, theo dõi thói quen | dễ loãng app | mình khuyên |
| Widget màn khóa | chỉ Android mới, tùy hãng máy | đề xuất trong đặc tả |
| Skill xem chỉ số, báo cáo bên liên quan, tổng hợp nghiên cứu | chưa có số liệu, nhóm hay dữ liệu phỏng vấn | mình chọn |
| Đẩy lên GitHub | chưa có repo | chờ bạn |

## Chưa kiểm chứng
- Chưa thử gì trên điện thoại thật (nhắc hẹn, thông báo, phát âm, tải gói).
- Persona, empathy map là giả định; 6 câu tự phỏng vấn chưa trả lời; chưa rõ bạn có dùng thử app sẵn có 1 tuần không.
- Màn hình mới thử phần bấm của `Vocab*`, `Tools`; các màn khác chưa có bộ thử.
- Giấy phép nghĩa tiếng Việt chưa rõ (`../src/modules/vocab/build/SOURCES.md`).

## Cố ý không đóng vào zip
Nguồn từ điển tải về (khoảng 200 MB, của bên thứ ba). Tải lại bằng `fetch-sources.sh`, đối chiếu `sources.sha256`. Chỉ cần khi dựng lại kho; kho đã dựng nằm sẵn trong zip.
