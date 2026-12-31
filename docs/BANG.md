# Bảng tình trạng
Tự sinh bằng `node scripts/bang.mjs`, đừng sửa tay. Đổi việc tiếp theo ở `docs/phan.json`; đổi trạng thái tính năng ở `module.json` của nó.

## Khung
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `khung` | Khung app | Đang làm | Thêm màn cài đặt chung khi có tính năng cần | `src/app/` |

## Tính năng
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `calendar` | Lịch | Đã vẽ | Chặng 5; vẽ màn học kỳ và môn trước khi viết mã | `src/modules/calendar/` |
| `notes` | Ghi chú | Đã vẽ | Chặng 5 | `src/modules/notes/` |
| `plan` | Kế hoạch | Đã vẽ | Chặng 4: bước đầu 10 phút; đủ mốc ở chặng 5 | `src/modules/plan/` |
| `today` | Hôm nay | Đang làm | Chặng 4: bước đầu 10 phút, nhắc tối; thẻ của tiện ích khác ở chặng 5 | `src/modules/today/` |
| `tools` | Tiện ích | Đã vẽ | Tự liệt kê tiện ích; thêm cài đặt, thùng rác khi có dữ liệu | `src/modules/tools/` |
| `vocab` | Học tiếng Anh | Đang làm | Chờ người dùng báo lỗi; sổ từ và phần nghe để cuối chặng 5 | `src/modules/vocab/` |

## Dùng chung
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `auth` | Đăng nhập, xin quyền | Mới có đặc tả | Chặng 5, cùng đồng bộ | `src/core/auth/` |
| `capture` | Ghi nhanh | Đang làm | Thử với 20 câu thật của người dùng; lặp ở chặng 5 | `src/core/capture/` |
| `data` | Dữ liệu | Đang làm | Chặng 4: việc khó, số lần hoãn; chặng 5: lặp, học kỳ, môn, nhãn, đồng bộ | `src/core/data/` |
| `reminders` | Nhắc hẹn | Đang làm | Chặng 4: nút Xong, Hoãn không mở app, nhắc tối, nhắc bù khi máy tắt | `src/core/reminders/` |
| `search` | Tìm kiếm | Mới có đặc tả | Chặng 5, sau Ghi chú | `src/core/search/` |
| `ui` | Màu, chữ, thành phần | Đang làm | Thêm thành phần khi tính năng đầu tiên cần | `src/core/ui/` |

## Nội dung
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `kho-tu` | Kho từ điển | Đang làm | Bản chính ở repo `ngq3076/dictionary`, sửa ở đó; nhờ người soát bộ CNTT; soạn câu cho cụm còn thiếu | `noi-dung/kho-tu/` |

## Thử riêng
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `ban-thu` | Bản thử nhắc hẹn | Đang làm | Bản cài đã có học từ, widget, ghi nhanh, Hôm nay; kế tiếp là nút của nhắc hẹn | `ban-thu/` |
