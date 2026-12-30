# Tổng kết đến 30/12/2026
Bản đồ tra nhanh. Việc tiếp theo và câu hỏi đang treo: `ban-giao.md`.

## Đã làm
| Việc | Ở đâu |
|---|---|
| Đọc tài liệu thiết kế, so app tương tự, persona, site map, user flow | `thiet-ke/bao-cao.md`, `thiet-ke/so-do.md` |
| Khung sườn 22 màn (web, Android, Từ vựng) | `thiet-ke/man-hinh/` |
| Bộ quy tắc, cấu trúc module, script kiểm tra | `../CLAUDE.md`, `WORKFLOW.md`, `../scripts/` |
| Đặc tả đợt 1 theo từng phần | `../src/core/`, `../src/modules/` |
| Kho từ hai bộ: tiếng Anh 6.024 từ, chuyên ngành CNTT 917 từ (20 chủ đề, 5 nhóm); câu ví dụ chỉ tiếng Anh | repo công khai `ngq3076/dictionary` |
| Đặc tả và 5 màn bấm thử Học tiếng Anh | `../src/modules/vocab/`, `thiet-ke/chi-tiet/` |
| Quy chuẩn giao diện, skill và máy kiểm | `thiet-ke/QUY-CHUAN.md`, `../.claude/skills/giao-dien-gon/` |
| Khung quản lý: chia phần, bảng tình trạng, chặn sửa lan | `KHUNG-QUAN-LY.md`, `BANG.md` |
| PRD, lộ trình, kế hoạch đợt 1 | `PRD-dot-1.md`, `ROADMAP.md`, `KE-HOACH-DOT-1.md` |
| Giao diện chi tiết đợt 1, 23 khung bấm thử được, kèm bộ thử | `thiet-ke/chi-tiet/` |

Mã app: khung với 5 trang trống (`../src/app/`), chưa có tính năng. Tình trạng từng phần: `BANG.md`.

## Đã duyệt
Báo cáo thiết kế, phạm vi đợt 1, và mọi đề xuất đến 27/12 (trừ E, G): `DECISIONS.md`.

## Chờ duyệt
| Việc | Mình đề xuất |
|---|---|
| Giao diện chi tiết đợt 1 (`thiet-ke/chi-tiet/`) | bấm thử 5 việc rồi duyệt |
| Web hiện "điện thoại đã nhận" hay "chưa thấy điện thoại nhận" cho từng lời nhắc | đưa vào đợt 1 |
| Giao diện Học tiếng Anh, hai mục | bấm thử rồi duyệt |
| E mẫu ghi chú sau buổi dạy | chưa đề xuất đợt |
| G tính điểm | không làm; báo cáo đã duyệt để ở mục chưa làm |

## Dự định (sau khi duyệt)
1. Duyệt giao diện chi tiết đợt 1.
2. Viết mã theo bước 1 đến 5 (`KE-HOACH-DOT-1.md`), dùng thật 2 tuần.
3. Học tiếng Anh; đợt 2 (ảnh thời khóa biểu, thông báo, tự xếp lịch); đợt 3 (lộ trình học).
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

## Chưa kiểm chứng
- Chưa thử gì trên điện thoại thật (nhắc hẹn, thông báo, phát âm, tải gói).
- Persona, empathy map là giả định; 6 câu tự phỏng vấn chưa trả lời; chưa rõ bạn có dùng thử app sẵn có 1 tuần không.
- Giao diện đợt 1 đã thử logic bằng script và xem ảnh; chưa ai bấm thử thật.
- Giấy phép nghĩa tiếng Việt chưa rõ ; 2.206 từ đó chỉ còn ở repo riêng tư này.

## Cố ý không đóng vào zip
Nguồn từ điển tải về (khoảng 200 MB, của bên thứ ba). Tải lại bằng `fetch-sources.sh`, đối chiếu `sources.sha256`. Chỉ cần khi dựng lại kho; kho đã dựng nằm sẵn trong zip.
