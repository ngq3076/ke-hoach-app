# Bảng tình trạng
Tự sinh bằng `node scripts/bang.mjs`, đừng sửa tay. Đổi việc tiếp theo ở `docs/phan.json`; đổi trạng thái tính năng ở `module.json` của nó.

## Khung
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `khung` | Khung app | Đang làm | Bạn bấm thử khung, rồi thêm màn cài đặt chung khi có tính năng cần | `src/app/` |

## Tính năng
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `calendar` | Lịch | Đã vẽ | Chặng 5; vẽ màn học kỳ và môn trước khi viết mã | `src/modules/calendar/` |
| `notes` | Ghi chú | Đã vẽ | Chặng 5 | `src/modules/notes/` |
| `plan` | Kế hoạch | Đã vẽ | Chặng 4: bước đầu 10 phút; đủ mốc ở chặng 5 | `src/modules/plan/` |
| `today` | Hôm nay | Đã vẽ | Chặng 3: danh sách việc vừa ghi; đủ màn ở chặng 5 | `src/modules/today/` |
| `tools` | Tiện ích | Đã vẽ | Tự liệt kê tiện ích; thêm cài đặt, thùng rác khi có dữ liệu | `src/modules/tools/` |
| `vocab` | Học tiếng Anh | Đang làm | Người dùng dùng thử 7 ngày trong bản cài thử; sau đó widget, minigame; phần nghe để cuối chặng 5 | `src/modules/vocab/` |

## Dùng chung
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `auth` | Đăng nhập, xin quyền | Mới có đặc tả | Chặng 5, cùng đồng bộ | `src/core/auth/` |
| `capture` | Ghi nhanh | Mới có đặc tả | Chặng 3 | `src/core/capture/` |
| `data` | Dữ liệu | Mới có đặc tả | Chặng 1: chỉ phần lưu trên máy, đủ trường để đồng bộ sau; trình cách làm trước khi viết | `src/core/data/` |
| `reminders` | Nhắc hẹn | Mới có đặc tả | Chờ kết quả 7 ngày thử trên điện thoại thật; mã ở chặng 2 và 4 | `src/core/reminders/` |
| `search` | Tìm kiếm | Mới có đặc tả | Chặng 5, sau Ghi chú | `src/core/search/` |
| `ui` | Màu, chữ, thành phần | Đang làm | Thêm thành phần khi tính năng đầu tiên cần | `src/core/ui/` |

## Nội dung
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `kho-tu` | Kho từ điển | Đang làm | Bản chính ở repo `ngq3076/dictionary`, sửa ở đó; nhờ người soát bộ CNTT; soạn câu cho cụm còn thiếu | `noi-dung/kho-tu/` |

## Thử riêng
| Phần | Tên | Trạng thái | Việc tiếp theo | Thư mục |
|---|---|---|---|---|
| `ban-thu` | Bản thử nhắc hẹn | Đang làm | Đã đăng bản 0.1.6 ở Releases; người dùng cài và dùng 7 ngày | `ban-thu/` |
