# Hợp đồng giữa lõi và tiện ích

Làm hay sửa tiện ích chỉ cần đọc file này, không cần đọc ruột lõi. Đổi file này phải xin duyệt.

## Khai báo trong `module.json`
| Trường | Ý nghĩa |
|---|---|
| `id` | trùng tên thư mục; chữ thường, số, gạch nối |
| `name` | tên hiện cho người dùng |
| `phase` | 1, 2, 3 hoặc `"later"` |
| `status` | `planned`, `designed`, `building`, `live`, `off` |
| `nav` | `main` (5 mục chính) hoặc `tools` (nằm trong mục Tiện ích) |
| `icon` | nét vẽ SVG 24x24, bắt buộc với `nav: "main"` |
| `routes` | đường dẫn của tiện ích, không trùng nhau |
| `tables` | bảng riêng, tiền tố là id (`timetable-photo` thành `timetable_photo_`) |
| `screens` | tên artboard trong bản thiết kế |
| `provides` | những chỗ tiện ích cắm vào lõi |

## Chỗ cắm (`provides`)
| Khóa | Khi bật thì |
|---|---|
| `today` | màn Hôm nay có một dòng dẫn tới tiện ích |
| `quickCapture` | thêm cách hiểu câu gõ nhanh |
| `reminders` | thêm loại lời nhắc |
| `search` | cho tìm kiếm thấy dữ liệu riêng |
| `settings` | thêm một phần trong mục Tiện ích |

## Tiện ích được dùng
- `data`: đọc, ghi sự kiện, việc, mốc, học kỳ, môn và nhãn (người dùng tự thêm, không viết cứng tên nhãn nào). Xóa qua `data` luôn vào Thùng rác.
- `reminders`: đặt, hoãn, hủy lời nhắc, và phải khai loại `quan-trong` hay `tu-vung`.
- Giờ của mọi lời nhắc chính xác tới phút; một mục đặt được nhiều lời nhắc.
- `ui`: màu, chữ, thành phần dùng chung.

## Trang
- Mỗi tiện ích có `Trang.tsx`, xuất mặc định một component Preact. Khung tải nó khi người dùng mở.
- Trang nhận `TrangProps` (`src/core/tien-ich.ts`): `thamSo` là phần `:ten` trong đường dẫn; `tienIch` chỉ mục Tiện ích dùng.
- Trang lỗi thì khung tự chặn, không cần tự bắt.

## Quy ước
- Đăng ký ở `src/modules/registry.ts`, mỗi tiện ích một dòng.
- Khung (`src/app/`) và lõi không gọi tên riêng tiện ích nào, chỉ đọc danh sách đó rồi đưa cho mục Tiện ích.
- Tắt một tiện ích không được làm hỏng phần khác.
- Hai tiện ích cần chung thứ gì thì đưa xuống lõi, theo mục 3 của `docs/WORKFLOW.md`.
