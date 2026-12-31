# App kế hoạch cá nhân

App trị lười, trì hoãn, ghi chú lộn xộn. Web và Android: học từ, ghi nhanh, nhắc hẹn, lịch tuần, ghi chú, mốc có checklist. Mỗi tiện ích là một module riêng, thêm mới không sửa phần cũ.

Phiên nào cũng chỉ bắt đầu từ file này, rồi mở đúng phần cần sửa.

## Bắt đầu một phiên
1. Đọc `docs/KHUNG-QUAN-LY.md`: dự án chia phần thế nào, làm một việc theo các bước nào. **Phiên nào cũng theo khung này.**
2. Đọc `docs/ban-giao.md`: đang ở đâu, việc số 1 là gì. Tình trạng từng phần: `docs/BANG.md`.
3. Tra bảng dưới, chỉ mở những gì ở cột "Đọc".

| Việc | Đọc | Không đọc |
|---|---|---|
| Sửa một tiện ích | `src/modules/<id>/`, `src/core/CONTRACT.md` | tiện ích khác, ruột lõi, khung |
| Thêm tiện ích | `docs/WORKFLOW.md` mục 1, `src/core/CONTRACT.md` | mã của tiện ích khác |
| Sửa khung (menu, chuyển trang) | `src/app/` | tiện ích |
| Sửa một dịch vụ lõi | `src/core/<dịch vụ>/`, `src/core/CONTRACT.md` | tiện ích không dùng dịch vụ đó |
| Sửa kho từ điển | **repo khác**: `ngq3076/dictionary`, đọc `README.md` ở đó | cả repo này; `noi-dung/kho-tu/` chỉ là bản lưu |
| Sửa một màn thiết kế | `docs/thiet-ke/chi-tiet/nguon/<phần>/`, rồi chạy `dung-khung.mjs` | các màn khác, `Main.dc.html` (tệp dựng ra) |

**Đụng tới giao diện (vẽ hoặc viết mã) thì đọc thêm `docs/thiet-ke/QUY-CHUAN.md`**: đơn giản, sạch, không chữ giải thích. Skill `giao-dien-gon` nhắc các bước.

Nếu phải đọc ngoài bảng này thì ranh giới đang sai: nói ra trước khi sửa.

## Tiện ích (`src/modules/`)
<!-- modules:start -->
| id | Tên | Đợt |
|---|---|---|
| `today` | Hôm nay | 1 |
| `calendar` | Lịch | 1 |
| `plan` | Kế hoạch | 1 |
| `notes` | Ghi chú | 1 |
| `tools` | Mục Tiện ích (bật tắt, cài đặt) | 1 |
| `vocab` | Học tiếng Anh | 1 |
<!-- modules:end -->

Chưa mở, tới lượt thì tạo theo quy trình thêm tiện ích: nhập thời khóa biểu từ ảnh (đợt 2, đã có khung `ImportReview`), lộ trình học (đợt 3, đã có khung `Roadmap`, `WebRoadmap`), Google Calendar, tổng kết tuần, Pomodoro. Widget và minigame học từ nằm trong `vocab`.

## Lõi (`src/core/`)
| Dịch vụ | Lo việc gì |
|---|---|
| `auth` | đăng nhập, xin quyền lần đầu |
| `data` | sự kiện, việc, mốc dùng chung và đồng bộ |
| `reminders` | lời nhắc, thông báo Android |
| `capture` | ghi nhanh, một hay nhiều việc |
| `search` | tìm kiếm |
| `ui` | màu, chữ, thành phần dùng chung |

## Luật cứng
1. Tiện ích chỉ import từ `src/core/` và thư mục của chính nó.
2. Bảng riêng của tiện ích mang tiền tố là id của nó. Không ghi vào bảng của tiện ích khác.
3. Thêm tiện ích chỉ chạm ngoài thư mục của nó ở 3 chỗ: 1 dòng trong `src/modules/registry.ts`, 1 dòng ở bảng trên, file migration mang id của nó.
4. Đổi phần nào thì sửa luôn `MODULE.md` hoặc `README.md` của phần đó.
5. Khóa bí mật không nằm trong mã hay repo. AI chỉ gọi qua hàm máy chủ.
6. Commit mở đầu bằng tên phần, ví dụ `[notes] thêm lọc theo thẻ`, và chỉ chứa tệp của phần đó. Git tự chặn nếu sửa lan.
7. Khung (`src/app/`) không chứa tính năng và không gọi thẳng tiện ích nào.

## Phải xin duyệt trước khi làm
- Tiện ích mới, hoặc đổi phạm vi một đợt.
- Sửa lõi (kể cả `CONTRACT.md` và bảng dùng chung), xóa dữ liệu.
- Thêm dịch vụ tốn phí, phát hành bản mới.

Còn lại (sửa lỗi, đổi chữ, chỉnh giao diện trong một tiện ích) thì làm rồi báo.

## Trước khi báo xong
- Mọi việc: `node scripts/pham-vi.mjs <phần>`, rồi `npm run kiem` (lần đầu cần `npm install`).
- Sửa khung hoặc lõi: thêm `npm run build` để đo dung lượng.
- Ghi một dòng "Lịch sử" ở phần đã sửa.
- Dừng phiên thì ghi đè `docs/ban-giao.md`, tối đa 60 dòng.

## Bản đã duyệt (để tra khi cần, không đọc mỗi phiên)
- Quyết định: `docs/DECISIONS.md`
- Tổng kết (đã làm, dự định, chờ duyệt, không làm): `docs/TONG-KET.md`
- Kế hoạch đã duyệt: `docs/PRD-dot-1.md`, `docs/ROADMAP.md`, `docs/KE-HOACH-DOT-1.md`
- Báo cáo thiết kế: `docs/thiet-ke/bao-cao.md`, sơ đồ: `docs/thiet-ke/so-do.md`
- Giao diện chi tiết đợt 1 (chờ duyệt): `docs/thiet-ke/chi-tiet/`, sửa trong `nguon/` rồi chạy `dung-khung.mjs`
- Khung sườn màn hình: `docs/thiet-ke/man-hinh/` (bản chép ngày 27/12; `canvas.json` ghi vị trí các khung)

## Cách làm việc với người dùng
- Trả lời bằng tiếng Việt.
- Tự quyết thử bao nhiêu là đủ: nhiều loại tình huống, không lặp một loại, kết quả phải ổn định.
- Không tự mua bất cứ thứ gì.
- Khi người dùng muốn dừng: làm theo `docs/cach-ban-giao.md`.
