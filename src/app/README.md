# khung: khung app
Menu, chuyển trang và chặn lỗi. Không có tính năng nào ở đây.

| Tệp | Lo việc gì |
|---|---|
| `main.tsx` | gắn app vào trang, nạp phông và màu |
| `Khung.tsx` | menu, chọn trang theo đường dẫn, tải trang khi mở |
| `danh-sach.ts` | ghép `src/modules/registry.ts` với `module.json` |
| `duong-dan.ts` | đọc đường dẫn sau dấu `#`, có tham số `:ten` |
| `ChanLoi.tsx` | trang nào lỗi thì chỉ trang đó báo, có nút Thử lại |

## Luật
- Khung chỉ đọc `src/core/` và `src/modules/registry.ts`, không gọi thẳng tiện ích. `check.mjs` chặn.
- Ngoại lệ duy nhất: mục có id `tools` sáng lên khi đang mở một tiện ích phụ.
- Điện thoại: menu dưới. Rộng từ 800px: menu bên trái.
- Thêm trang thì thêm ở tiện ích, không sửa khung.

## Chạy
`npm run dev` mở tại máy; `npm test`; `npm run build` dựng và đo dung lượng; `npm run xem` ra một tệp HTML để bấm thử.

## Lịch sử
- 30/12/2026: tạo khung với 5 trang trống.
- 30/12/2026: giao diện theo quy chuẩn gọn, bỏ chữ giải thích.
- 31/12/2026: nút ghi nhanh ở các màn chính.
- 31/12/2026: `tienIch` cho biết tiện ích nào muốn có dòng ở Hôm nay.
