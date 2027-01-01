# calendar: Lịch

## Mục đích
Xem lịch học và lịch cá nhân theo tuần và tháng, thêm lịch học và sự kiện bằng tay.

## Màn hình
Bảng lịch tuần và tháng kèm chi tiết ở dưới, chi tiết buổi, thêm và sửa sự kiện, thêm và sửa lịch học, học kỳ, môn, giờ từng tiết (làm thẳng bằng mã, chưa có bản vẽ).

## Dữ liệu
Không có bảng riêng. Đọc, ghi `events` qua `data`.

## Luật
- Chọn Cả hai, Lịch học hoặc Cá nhân; máy nhớ lựa chọn. Lịch học là buổi có `lop`, tiết hoặc môn (`laHoc`); việc và mốc có ngày thuộc Cá nhân.
- Bảng lịch: lịch học chỉ ghi tiết và phòng (không phòng thì ghi nhãn, như Trực tuyến), còn lại chỉ ghi tên. Chi tiết đủ thông tin ở dưới, xếp theo giờ; bấm một ngày thì chỉ hiện ngày đó, bấm lại thì hiện cả tuần hoặc tháng. Ô tháng quá 3 mục thì gộp "+số".
- Lịch học nhập tay (`Lop.tsx`): tên, thứ, tiết hoặc giờ, từ ngày và đến ngày (trống được), phòng, nhãn tự ghi. Giai đoạn khác: khoảng ngày đổi nhãn hoặc phòng, thay hẳn phòng chính. Không cần học kỳ.
- Sự kiện chỉ bắt buộc tên và ngày. Có giờ thì mặc định nhắc trước 30 phút, bỏ được; không giờ thì chỉ ghi lên lịch, không nhắc.
- Việc riêng như lịch thật không đưa vào repo: nhập bằng tệp ở Tiện ích, Sao lưu.
- Đầu kỳ: tạo học kỳ một lần (ngày đầu tuần 1, số tuần, tuần nghỉ), rồi mỗi môn nhập thứ, tiết bắt đầu, tiết kết thúc, phòng. Không phải nhập giờ.
- Giờ của từng tiết là một bảng sửa được trong cài đặt; trường đổi giờ thì sửa một chỗ.
- Đầu tuần ghi "Tuần 5" theo học kỳ. Tuần nghỉ hiện mờ, không nhắc.
- Sự kiện lặp theo tuần, tháng hoặc năm, có ngày bắt đầu và kết thúc.
- Với một buổi trong chuỗi: đổi giờ, phòng, ngày; cho nghỉ; thêm buổi bù. Các buổi khác giữ nguyên.
- Mỗi buổi đặt nhiều lần nhắc, tự nhập số phút, giờ, ngày. Đổi giờ bắt đầu thì giờ kết thúc đi theo, giữ độ dài buổi.
- Trùng giờ vẫn cho lưu. Báo trùng để sau đợt 1 (bản vẽ đã có sẵn).
- Nhãn lấy từ `data`, thêm mới ngay trong form, không bắt buộc.
- Nhãn Dạy có sẵn: buổi ghi rõ đứng chính hay trợ giảng.
- Buổi của môn sửa ở trang môn; đổi thứ của một buổi, đổi kiểu lặp hay ngày đầu chuỗi thì các ngoại lệ cũ bị bỏ.
- Điện thoại và web dùng chung một bảng 7 cột.
- Nhập thời khóa biểu từ ảnh là tiện ích riêng (đợt 2), không nằm ở đây.

## Kiểm thử
Tuần vắt qua hai tháng; tuần nghỉ Tết; môn học hai buổi một tuần; đổi bảng giờ tiết giữa kỳ; hai buổi trùng giờ; lớp học đổi sang trực tuyến giữa kỳ; sự kiện không giờ; nghỉ một buổi trong chuỗi lặp; giờ kết thúc sớm hơn giờ bắt đầu.

## Lịch sử
- 25/12/2026: tạo từ khung sườn đã duyệt.
- 29/12/2026: thêm A, B, C; vẽ bản chi tiết.
- 30/12/2026: thêm học kỳ, môn, nhập theo tiết (đã duyệt, chưa vẽ màn).
- 30/12/2026: có trang trống trong khung app (`Trang.tsx`), chưa có tính năng.
- 30/12/2026: giao diện theo quy chuẩn gọn, bỏ chữ giải thích.
- 30/12/2026: nhãn tự thêm; nhiều lần nhắc tới từng phút.
- 31/12/2026: báo trùng giờ lùi ra sau đợt 1.
- 31/12/2026: có mã: tuần, ngày, thêm sửa buổi, lặp, đổi và nghỉ một buổi, buổi bù, học kỳ, môn, giờ tiết.
- 01/01/2027: bảng tuần và tháng gọn thay lưới giờ và xem ngày; chọn lịch học, cá nhân; lịch học nhập tay; sự kiện không cần giờ, có ghi chú. Người dùng yêu cầu.
