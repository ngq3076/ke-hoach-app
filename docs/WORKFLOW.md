# Quy trình
Cách chia phần và cách bắt đầu một việc: `docs/KHUNG-QUAN-LY.md`. File này ghi các bước chi tiết.

## 1. Thêm tiện ích
1. `node scripts/new-module.mjs <id> "<Tên>"`: tạo thư mục từ mẫu và thêm dòng vào bảng ở `CLAUDE.md`.
2. Điền `MODULE.md`: mục đích, màn hình, dữ liệu, luật, cách thử. Gửi duyệt rồi dừng.
3. Vẽ màn hình, mỗi màn một artboard, ghi tên vào `screens` của `module.json`. Gửi duyệt rồi dừng.
4. Viết `Trang.tsx` và mã trong thư mục tiện ích, thêm 1 dòng ở `src/modules/registry.ts`.
5. `node scripts/check.mjs <id>` và test của tiện ích (`npx vitest run src/modules/<id>`).
6. Đổi `status`, sửa dòng ở `docs/phan.json`, chạy `node scripts/bang.mjs`, ghi "Lịch sử", cập nhật `docs/ban-giao.md`.

## 2. Sửa tiện ích
1. Đọc `MODULE.md`, rồi chỉ các file trong thư mục đó.
2. Thấy cần đổi lõi thì dừng, chuyển sang mục 3.
3. `node scripts/check.mjs <id>`, test của tiện ích, ghi "Lịch sử".

## 3. Sửa lõi
1. Đọc `README.md` của dịch vụ và `src/core/CONTRACT.md`.
2. Tìm tiện ích bị ảnh hưởng: tìm chuỗi `core/<dịch vụ>` trong `src/modules/`.
3. Nêu sẽ đổi gì và ảnh hưởng tiện ích nào. Gửi duyệt rồi dừng.
4. `npm run kiem` (luật, kiểu dữ liệu, toàn bộ test).

## 4. Sửa khung app
Đọc `src/app/README.md`. Khung lo menu và chuyển trang; thấy mình đang viết tính năng ở đây là sai chỗ. Xong chạy `npm run kiem` và `npm run build`.

## 5. Sửa kho từ
Làm ở repo `ngq3076/dictionary`: đọc `README.md` ở đó, mục "Sửa một từ". Không sửa `noi-dung/kho-tu/` ở repo này.

## Thử thế nào là đủ
Chọn nhiều kiểu tình huống khác nhau, không lặp một kiểu nhiều lần:
- bình thường, chưa có dữ liệu, nhập sai;
- sát giờ, qua ngày, qua tuần, cuối tháng;
- mất mạng rồi đồng bộ lại;
- bị tắt quyền thông báo.

Nhắc hẹn phải thử trên điện thoại thật, lúc app đã đóng.

Đạt khi mọi test qua và chạy lại vẫn qua. Test lúc qua lúc không là chưa đạt.
