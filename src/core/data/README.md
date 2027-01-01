# data: dữ liệu dùng chung và đồng bộ

## Luật
- `profiles`: cài đặt, giờ rảnh, giờ ngủ, bảng giờ của từng tiết.
- `labels` (nhãn): tên, màu (chọn trong bảng màu có sẵn), thứ tự. Có sẵn Học, Dạy, Dự án; người dùng thêm, đổi tên, đổi màu, xóa. Không trùng tên (không phân biệt hoa thường, dấu). Mục giữ `label_id`, có thể trống. Xóa nhãn thì mục vẫn còn, chỉ hết nhãn; khôi phục được như mọi thứ đã xóa.
- `terms` (học kỳ): tên, ngày đầu tuần 1, số tuần, các khoảng nghỉ (Tết, thi). Mỗi lúc chỉ một học kỳ đang mở.
- `courses` (môn hoặc lớp dạy): học kỳ, tên, mã, nhãn, phòng, giảng viên, màu.
- `events`: tên, giờ, địa điểm, lặp (không, tuần, tháng, năm; từ ngày, đến ngày), nhãn, đứng chính hay trợ giảng (có thể trống), nguồn, môn (có thể trống).
- Đổi hay nghỉ một buổi trong chuỗi: lưu ngoại lệ theo ngày của buổi đó, không sửa cả chuỗi. Buổi bù là một sự kiện không lặp.
- Lặp theo tháng mà tháng thiếu ngày thì lấy ngày cuối tháng (đề xuất).
- `tasks`: tên, hạn, xong chưa, mốc liên quan, môn. Bước checklist là việc gắn với một mốc, giữ thêm khoảng cách tới mốc: số, đơn vị (phút, giờ, ngày), trước hay sau, giờ riêng (chỉ với đơn vị ngày, có thể trống).
- `milestones`: ngày giờ, mẫu đã dùng (có thể trống), nhãn, môn.
- `reminders`: giờ nổ, chính xác tới phút, gắn với sự kiện, việc hoặc bước, trạng thái. Một mục có nhiều lời nhắc.
- Buổi học thuộc một học kỳ tự lặp tới hết số tuần và tự bỏ khoảng nghỉ của học kỳ đó. Đổi khoảng nghỉ thì lịch đổi theo.
- Mốc và việc một lần giữ ngày, giờ địa phương kèm múi giờ; việc có thể chỉ có ngày. Chuỗi lặp lưu giờ địa phương kèm múi giờ ("07:00, Asia/Ho_Chi_Minh"), để đi nước khác hay đổi giờ mùa không làm lệch buổi học.
- Đổi bảng chỉ bằng migration.

### Đồng bộ
- Trên máy chủ chỉ một bảng `dong`: mỗi mục một dòng, nội dung ở `noi_dung` (jsonb), có `user_id`, `bang`, `id`, `edited_at`, `rev`, phân quyền theo dòng. Thêm tiện ích thì không phải đổi máy chủ. Tạo bằng `may-chu/001-dong-bo.sql`.
- App chỉ được đọc thẳng; ghi phải qua hàm `day`.
- **Ghi vào máy trước.** Màn đổi ngay, thay đổi vào hàng chờ rồi mới đẩy lên. Đẩy lại cùng một thay đổi không sinh bản thứ hai.
- **`rev` do máy chủ đánh**, tăng dần cho từng người dùng, trong cùng giao dịch với lần ghi và có khóa, nên số nhỏ luôn hiện ra trước số lớn. Máy chỉ kéo các dòng có `rev` lớn hơn số đã có. Không kéo theo giờ, vì sửa lúc mất mạng rồi đẩy muộn sẽ bị bỏ sót.
- **Xóa là đặt `deleted_at`**, không xóa dòng ngay: máy khác thấy để gỡ mục và hủy lời nhắc. Mục đã xóa nằm ở Thùng rác 30 ngày, khôi phục được, sau đó mới xóa hẳn.
- Dấu xóa nằm mãi trên máy chủ, nên máy lâu không mở vẫn không lỡ. Trên máy thì dọn sau 30 ngày.
- Sửa cùng một mục trên 2 máy: giữ bản có `edited_at` sau. Giờ máy chạy nhanh hơn máy chủ thì tính bằng giờ máy chủ. Xóa và sửa cùng lúc cũng theo luật này.
- Đăng xuất khi còn thay đổi chờ: hỏi trước, không tự bỏ.

### Sao lưu
- Nút "Xuất dữ liệu" tạo một tệp JSON đủ mọi bảng, kèm số phiên bản. Nhập lại được; mục trùng `id` thì giữ bản sửa sau.
- Điện thoại tự xuất mỗi tuần vào `Documents/KeHoach` (gỡ app vẫn còn, chọn lại được khi nhập), giữ 4 bản gần nhất. Lần tự xuất hỏng thì báo ở mục Tiện ích.
- Máy chủ miễn phí tự tạm dừng khi ít dùng: app vẫn chạy trên máy, và nói rõ "chưa đồng bộ từ ngày...".

### Đã có mã (chặng 3 tới 5)
- `muc.ts`: sự kiện, việc, mốc, ghi chú trên máy, mỗi loại một bảng (`data_events`, `data_tasks`, `data_milestones`, `data_notes`), đủ `id`, `edited_at`, `deleted_at` và dấu `cho` (chờ đẩy lên). Xóa là đánh dấu, giữ 30 ngày. Bảng đọc không được thì giữ một bản `_hong`, không ghi đè mất.
- Mỗi mục giữ thêm: `buoc` (việc khó, 10 phút đầu làm gì), `hoan` (đã hoãn mấy lần, -1 là đang làm 10 phút đầu), `nhac_lai` (giờ nhắc lại), `hoi_lai` (việc chưa có ngày, nhắc tối hỏi lại từ ngày này). Đổi ngày, giờ hay đánh dấu xong thì xóa lần hoãn cũ.
- `bang.ts`: một bảng bất kỳ (`bang('tên_bảng')`), đủ trường đồng bộ, xóa hoàn tác được. Nhãn, học kỳ, môn, giờ tiết (`lich-hoc.ts`), mẫu, ý tưởng đều dùng nó.
- `buoi.ts`: trải lịch lặp và buổi của môn thành từng buổi; ngoại lệ một buổi giữ ở `ngoai` theo ngày gốc. Mọi nơi cần "ngày này có gì" phải gọi `cacBuoi`, đừng đọc thẳng `ngay` của lịch.
- Lịch học nhập tay là một sự kiện có `lop`: thứ, từ ngày, đến ngày (trống được), nhãn tự ghi `hinh`, và các giai đoạn đổi phòng hay nhãn (`dot`). Giờ theo `tiet` hoặc giờ riêng. `laHoc` tách lịch học với lịch cá nhân.
- Sự kiện không có giờ là sự kiện cả ngày, không nhắc.
- `moc.ts`: giờ của bước theo mốc. Dời mốc, xong mốc, xóa mốc thì các bước theo (`sua`, `xoa` trong `muc.ts`).
- `sao-luu.ts`: xuất và nhập một tệp JSON, đi theo tiền tố bảng.
- `ngay.ts`: phép tính ngày, thứ, giờ dùng chung.
- `dong-bo.ts`: kéo, gộp, đẩy. Tiện ích giữ dữ liệu kiểu riêng thì tự khai nguồn (`khaiNguon`), như nhật ký ôn từ ở `vocab/dong-bo.ts`.
- Ghi chú ở lại đây (`data_notes`) vì ghi nhanh và tìm kiếm cũng dùng.

## Kiểm thử
Sửa lúc mất mạng rồi nối lại; 2 máy sửa cùng mục; người dùng khác không đọc được dữ liệu; máy A sửa lúc mất mạng, máy B đồng bộ, rồi A mới đẩy lên; xóa ở A khi B đang mất mạng; đồng hồ máy chạy sai; đẩy hai lần; quá 30 ngày; tuần nghỉ Tết giữa học kỳ; xuất rồi nhập lại phải y như cũ.

## Lịch sử
- 25/12/2026: tạo từ thiết kế đã duyệt.
- 29/12/2026: thêm lặp tháng, năm, ngoại lệ một buổi, theo quyết định cùng ngày.
- 30/12/2026: thêm học kỳ, môn; đồng bộ theo `rev`, dấu xóa, thùng rác, sao lưu; chuỗi lặp lưu giờ địa phương. Đã duyệt.
- 30/12/2026: nhãn thành bảng riêng do người dùng tự thêm, thay ba vai cố định; bước và lời nhắc tính tới phút; một mục nhiều lời nhắc. Người dùng yêu cầu.
- 31/12/2026: viết phần lưu trên máy cho ghi nhanh và Hôm nay.
- 31/12/2026: thêm bước đầu của việc khó, số lần hoãn, giờ nhắc lại, ngày hỏi lại.
- 31/12/2026: có mã nhãn, học kỳ, môn, giờ tiết, lịch lặp, bước của mốc, xuất và nhập dữ liệu.
- 31/12/2026: có mã đồng bộ. Hàm máy chủ đã chạy thử trên Postgres (PGlite); Supabase thật: đạt, giữa hai trình duyệt.
- 31/12/2026: tự lưu hằng tuần trên điện thoại (`tuXuat`), chưa thử trên máy thật.
- 01/01/2027: thêm lịch học nhập tay (`lop`), sự kiện cả ngày. Người dùng yêu cầu.
- 01/01/2027: nguồn đồng bộ thêm `dayLai`, để đẩy lại hết khi đổi máy chủ.
