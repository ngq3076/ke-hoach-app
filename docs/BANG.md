# Bảng tình trạng
Tự sinh bằng `node scripts/bang.mjs`, đừng sửa tay. Đổi việc tiếp theo ở `docs/phan.json`; đổi trạng thái tính năng ở `module.json` của nó.

## Khung
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `khung` | Khung app | Đang làm | Thêm màn cài đặt chung khi có tính năng cần | `src/app/` |

## Tính năng
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `calendar` | Lịch | Đang làm | Chờ người dùng báo lỗi | `src/modules/calendar/` |
| `notes` | Ghi chú | Đang làm | Chờ người dùng báo lỗi | `src/modules/notes/` |
| `plan` | Kế hoạch | Đang làm | Chờ người dùng báo lỗi | `src/modules/plan/` |
| `today` | Hôm nay | Đang làm | Chờ người dùng báo lỗi | `src/modules/today/` |
| `tools` | Tiện ích | Đang làm | Bật tắt tiện ích, tài khoản (cùng đăng nhập) | `src/modules/tools/` |
| `vocab` | Học tiếng Anh | Đang làm | Chờ người dùng báo lỗi; sổ từ và phần nghe để cuối chặng 5 | `src/modules/vocab/` |

## Dùng chung
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `auth` | Đăng nhập, xin quyền | Đang làm | Điền địa chỉ Supabase rồi thử thật | `src/core/auth/` |
| `capture` | Ghi nhanh | Đang làm | Thử với 20 câu thật của người dùng | `src/core/capture/` |
| `data` | Dữ liệu | Đang làm | Thử đồng bộ với Supabase thật; tự xuất hằng tuần | `src/core/data/` |
| `reminders` | Nhắc hẹn | Đang làm | Chờ người dùng báo lỗi; chặng 5: nhắc cho mục thêm trên web | `src/core/reminders/` |
| `search` | Tìm kiếm | Đang làm | Chờ người dùng báo lỗi | `src/core/search/` |
| `ui` | Màu, chữ, thành phần | Đang làm | Thêm thành phần khi tính năng đầu tiên cần | `src/core/ui/` |

## Nội dung
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `kho-tu` | Kho từ điển | Đang làm | Bản chính ở repo `ngq3076/dictionary`, sửa ở đó; nhờ người soát bộ CNTT; soạn câu cho cụm còn thiếu | `noi-dung/kho-tu/` |

## Thử riêng
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `ban-thu` | Bản thử nhắc hẹn | Đang làm | Bản cài đã có học từ, widget, ghi nhanh, Hôm nay, nhắc hẹn, Lịch, Kế hoạch, Ghi chú; kế tiếp là đăng nhập, đồng bộ | `ban-thu/` |
