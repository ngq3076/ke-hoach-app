# today: Hôm nay

## Mục đích
Mở app là biết hôm nay có gì và mốc nào sắp tới.

## Màn hình
Một màn trên điện thoại, một trên web. Chi tiết việc (mở từ một việc). Mai có gì (`/toi`, mở từ nhắc tối hoặc cuối màn Hôm nay).

## Dữ liệu
Không có bảng riêng. Đọc sự kiện, việc, mốc từ `data`.

## Luật
- 3 khối: lịch trong ngày, cần làm, sắp đến hạn.
- Cần làm xếp theo giờ, việc và bước trộn chung.
- Mốc sắp đến ghi rõ còn mấy ngày.
- Mai có gì: ngày mai; việc còn dở (Xong, Mai); tối đa 3 việc chưa có ngày (Mai, Để sau 7 ngày, Bỏ).
- Tiện ích khác muốn hiện ở đây thì khai `provides.today`, không sửa màn này.

## Kiểm thử
Ngày trống; ngày rất nhiều mục; việc quá hạn; qua 0 giờ; mốc đúng hôm nay.

## Lịch sử
- 25/12/2026: tạo từ khung sườn đã duyệt.
- 29/12/2026: vẽ bản chi tiết.
- 30/12/2026: có trang trống trong khung app (`Trang.tsx`), chưa có tính năng.
- 30/12/2026: giao diện theo quy chuẩn gọn, bỏ chữ giải thích.
- 30/12/2026: Cần làm xếp theo giờ, bước hiện giờ.
- 31/12/2026: có mã: lịch hôm nay, cần làm, sắp đến hạn (14 ngày), sắp tới (mọi thứ còn lại); chạm để sửa. Chưa có thẻ của tiện ích khác.
- 31/12/2026: màn Mai có gì; mở được từ nhắc "Kẹt gì".
