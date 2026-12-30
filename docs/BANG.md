# Bảng tình trạng
Tự sinh bằng `node scripts/bang.mjs`, đừng sửa tay. Đổi việc tiếp theo ở `docs/phan.json`; đổi trạng thái tính năng ở `module.json` của nó.

## Khung
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `khung` | Khung app | Đang làm | Bạn bấm thử khung, rồi thêm màn cài đặt chung khi có tính năng cần | `src/app/` |

## Tính năng
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `calendar` | Lịch | Đã vẽ | Bước 3, tính năng làm đầu tiên | `src/modules/calendar/` |
| `notes` | Ghi chú | Đã vẽ | Bước 3, sau Kế hoạch | `src/modules/notes/` |
| `plan` | Kế hoạch | Đã vẽ | Bước 3, sau Hôm nay | `src/modules/plan/` |
| `today` | Hôm nay | Đã vẽ | Bước 3, sau Lịch | `src/modules/today/` |
| `tools` | Tiện ích | Đã vẽ | Tự liệt kê tiện ích; thêm cài đặt, thùng rác khi có dữ liệu | `src/modules/tools/` |
| `vocab` | Học tiếng Anh | Mới có đặc tả | Người dùng duyệt 5 màn mới; viết mã ở bước 5: màn học trước, lịch ôn sau | `src/modules/vocab/` |

## Dùng chung
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `auth` | Đăng nhập, xin quyền | Mới có đặc tả | Bước 4, cùng đồng bộ | `src/core/auth/` |
| `capture` | Ghi nhanh | Mới có đặc tả | Sau Kế hoạch | `src/core/capture/` |
| `data` | Dữ liệu | Mới có đặc tả | Bước 2: lưu trên máy, đủ trường để đồng bộ sau | `src/core/data/` |
| `reminders` | Nhắc hẹn | Mới có đặc tả | Chờ GitHub hết chặn để dựng bản thử | `src/core/reminders/` |
| `search` | Tìm kiếm | Mới có đặc tả | Sau Ghi chú | `src/core/search/` |
| `ui` | Màu, chữ, thành phần | Đang làm | Thêm thành phần khi tính năng đầu tiên cần | `src/core/ui/` |

## Nội dung
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `kho-tu` | Kho từ điển | Đang làm | Bản chính ở repo `ngq3076/dictionary`, sửa ở đó; nhờ người soát bộ CNTT; soạn câu cho cụm còn thiếu | `noi-dung/kho-tu/` |

## Thử riêng
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `ban-thu` | Bản thử nhắc hẹn | Đang làm | Chờ GitHub hết chặn, dựng bản cài | `ban-thu/` |
