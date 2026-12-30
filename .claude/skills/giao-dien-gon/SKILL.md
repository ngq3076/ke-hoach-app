---
name: giao-dien-gon
description: Dùng khi vẽ, viết mã, sửa hoặc duyệt bất kỳ màn nào của app kế hoạch, để giữ giao diện đơn giản, sạch, không chữ giải thích và không trông như AI làm.
---
1. Đọc `docs/thiet-ke/QUY-CHUAN.md`. Đó là luật; các tệp ở `tham-khao/` chỉ để tra thêm.
2. Dùng kiểu có sẵn (`docs/thiet-ke/chi-tiet/nguon/khung/kieu.mjs` cho bản vẽ, `src/core/ui/nen.css` cho mã). Không đặt màu, cỡ chữ, bóng đổ mới.
3. Làm xong thì đi một vòng cắt bớt: câu giải thích, thông tin lặp, hộp bọc, nút thừa. Tra `tham-khao/distill.md` khi màn còn rối, `tham-khao/clarify.md` khi viết chữ.
4. Rà dùng được bằng bàn phím, ô nhập, trạng thái trống và lỗi theo `tham-khao/vercel-web-interface-guidelines.md`.
5. `node scripts/kiem-giao-dien.mjs`, rồi xem ảnh ở 390px và 1280px trước khi báo xong.
