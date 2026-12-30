# Quy chuẩn giao diện
Áp cho mọi màn, cả bản vẽ lẫn mã app. Người dùng chốt 30/12/2026: **đơn giản, sạch, không chữ giải thích**.
Máy kiểm phần đo được: `node scripts/kiem-giao-dien.mjs` (nằm trong `npm run kiem`).

## Ba câu hỏi trước khi thêm bất cứ thứ gì
1. Bỏ nó đi thì người dùng có làm sai hay kẹt không? Không thì bỏ.
2. Chỗ khác trên màn đã nói điều này chưa? Rồi thì bỏ.
3. Có thể chỉ hiện khi cần không? Được thì ẩn đến lúc đó.

## Chữ
- **Không viết câu giải thích** màn này để làm gì, nút này làm gì, app hoạt động ra sao. Cần giải thích nghĩa là màn chưa rõ: sửa bố cục hoặc đổi tên nút.
- Chỉ hiện chữ khi có việc: lỗi, trùng giờ, quyền bị tắt, điện thoại chưa nhận nhắc. Mọi thứ ổn thì im lặng.
- Tên nút là một việc: Lưu, Thêm buổi, Xóa. Mục trống ghi vài chữ ("Hết việc"), không dỗ dành.
- Báo lỗi nói sai gì và sửa sao, trong một câu ngắn. Phần này không được cắt.
- Không dấu chấm cuối ở nhãn, nút, dòng báo. Không nối thông tin bằng dấu "·"; dùng dấu phẩy hoặc xuống dòng.
- Ghi chú cho người xem bản vẽ thì đặt ở ghi chú của bảng, không đặt trong màn.

## Bố cục
- Nền trắng, nội dung nằm thẳng trên nền. **Không bọc thẻ**; danh sách là dòng phẳng ngăn bằng một nét mảnh.
- Mỗi màn tối đa một nút xanh đặc. Nút phụ nền xám nhạt, nút xóa chỉ có chữ đỏ. Nút tròn ghi nhanh tính riêng.
- Khoảng cách: 4, 8, 12, 16, 24, 32. Trong nhóm thì sát, giữa hai nhóm là 32.
- Căn trái. Số, giờ căn cột (`tabular-nums`).

## Danh sách và giờ
- **Danh sách phân loại không được cố định** (nhãn, mẫu và những thứ tương tự): dùng khối `[[@nhan danh-sach khoa tên]]`, có nút + để thêm ngay tại chỗ, dài thì cuộn ngang. Khung chọn cố định chỉ dành cho thứ app tự quyết, như Tuần và Ngày.
- **Giờ tới từng phút.** Khoảng cách thời gian là ô số kèm đơn vị phút, giờ, ngày; không dùng danh sách mốc phút có sẵn.
- Dòng gọn trước, ô sửa mở ra khi bấm vào giờ. Mỗi lúc chỉ mở một dòng.
- Web rộng thì xếp hai cột, không để trống nửa màn.

## Màu
| Dùng cho | Màu |
|---|---|
| Nền; nền phụ; thanh bên | `#ffffff`; `#f3f3f5`; `#fafafa` |
| Chữ; chữ phụ | `#18181b`; `#62646c` |
| Nét ngăn; viền ô nhập | `#e9e9ec`; `#d3d4d9` |
| Nhấn: nút chính, mục đang chọn, hôm nay | `#1d4ed8` |
| Lỗi, quá hạn, xóa | `#b42318` |
| Nhãn: chấm tròn 8px, luôn kèm chữ; người dùng chọn trong 6 màu | `#1d4ed8`, `#d97706`, `#15803d`, `#7c3aed`, `#db2777`, `#0e7490` |

Khối tô màu nhạt theo nhãn chỉ dùng trong lưới lịch, nơi hình khối mang nghĩa giờ giấc.

## Chữ viết
Be Vietnam Pro, hai độ đậm 400 và 600. Cỡ: 12 (menu dưới, cột giờ), 13 (chữ phụ), 15 (chữ thường), 16 (trong ô nhập, để iPhone không tự phóng to), 17 (tiêu đề màn con), 24 (tiêu đề màn), 32 (từ đang học).

## Không dùng
Đổ bóng, chuyển sắc, kính mờ; vạch màu một bên hộp; nhãn nhỏ phía trên tiêu đề; số to kèm chú thích; thẻ lồng thẻ; ký tự `‹ › × →` thay biểu tượng (dùng SVG nét 2); hai biểu tượng giống nhau cho hai việc khác nhau trên một màn; chuyển động để trang trí.

## Không được đánh đổi
- Vùng chạm từ 44px, chữ tương phản từ 4,5:1, thấy rõ ô đang chọn bằng bàn phím.
- Nút chỉ có biểu tượng phải có `aria-label`; ô nhập phải có nhãn.
- Không chỉ dùng màu để phân biệt.
- Xóa thì có Hoàn tác. Cảnh báo ảnh hưởng tới nhắc hẹn phải hiện.

## Làm một màn
1. Dùng kiểu có sẵn: bản vẽ ở `chi-tiet/nguon/khung/kieu.mjs` (viết `[[ten]]`), mã app ở `src/core/ui/nen.css`. Thiếu thì thêm vào đó, không viết riêng ở màn.
2. Vẽ xong, xóa thử từng thứ một. Xóa mà màn vẫn dùng được thì bỏ hẳn.
3. Xem ảnh ở 390px và 1280px, với dữ liệu dài, trống và lỗi.

## Nguồn
Bản gốc nằm ở `.claude/skills/giao-dien-gon/tham-khao/`. Khi khác với file này thì theo file này.
- Vercel, [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines) (MIT): dùng được bằng bàn phím, ô nhập, trạng thái.
- Paul Bakaus, [Impeccable](https://github.com/pbakaus/impeccable) (Apache 2.0), phần distill và clarify: cắt bớt, viết chữ. Không cài phần chương trình chạy kèm.
- Đã đọc nhưng không dùng: Anthropic frontend-design, vì hướng tới giao diện táo bạo, khác biệt, ngược với yêu cầu đơn giản.
