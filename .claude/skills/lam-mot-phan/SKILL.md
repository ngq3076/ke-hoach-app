---
name: lam-mot-phan
description: Dùng khi bắt đầu bất kỳ việc sửa, thêm, thiết kế hay viết mã nào trong dự án app kế hoạch, để biết việc thuộc phần nào và chỉ sửa phần đó.
---
Làm theo `docs/KHUNG-QUAN-LY.md`:
1. Tìm phần trong `docs/BANG.md`.
2. Chỉ đọc tài liệu của phần đó (và `src/core/CONTRACT.md` nếu là tính năng).
3. Làm bước kế tiếp trong vòng Đặc tả, Thiết kế, Mã, Thử thật; bước cần duyệt thì dừng chờ người dùng.
4. `node scripts/pham-vi.mjs <phần>`, `npm run kiem`, ghi "Lịch sử", sửa `docs/phan.json`, `npm run bang`, commit `[<phần>] ...`.
