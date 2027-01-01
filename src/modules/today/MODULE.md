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
- Tiện ích khai `provides.today` thì có một dòng dẫn tới, không sửa màn này.
- Chạm buổi, mốc thì mở trang của Lịch, Kế hoạch bằng đường dẫn (`duong.ts`); chạm việc thì mở tấm sửa. Lịch lặp không nằm trong "Sắp tới".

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
- 31/12/2026: lịch lặp, tên mốc ở từng bước, tìm kiếm, dòng dẫn tới Học tiếng Anh.
- 01/01/2027: buổi học hiện nhãn lớp; lịch ở "Sắp tới" mở thẳng trang chi tiết.
