# Đánh giá chỗ yếu, 30/12/2026
Đã duyệt 30/12: app mục 1 đến 9, từ vựng mục 1 đến 9 (mục 10 cần nhờ người ngoài). App mục 10 để sau đợt 1. Các mục 2 đến 9 của app đã đưa vào đặc tả. "Đo" là đã kiểm trên dữ liệu hoặc đã tìm trong đặc tả; "đoán" là chưa thử.

## App
| # | Chỗ yếu | Hậu quả | Đề xuất | Lúc nào |
|---|---|---|---|---|
| 1 | Nhắc hẹn chưa thử trên máy thật (đo) | cả app dựa vào phần chưa biết chạy được không | làm bản thử 1a | ngay |
| 2 | Đồng bộ không có dấu "đã xóa" (đo) | xóa trên web, điện thoại vẫn còn mục và vẫn nhắc | thêm `deleted_at`, giữ 30 ngày, kiêm thùng rác | trước chặng 2 |
| 3 | Đồng bộ dựa vào giờ của máy (đo) | sửa lúc mất mạng rồi đẩy muộn thì máy kia bỏ sót | máy chủ đánh số thứ tự mỗi lần ghi, kéo theo số đó | trước chặng 2 |
| 4 | Không giới hạn số lời nhắc đặt sẵn (đo) | Android chặn ở 500 mỗi app; 30 từ một ngày cho 30 ngày là 900 | chỉ đặt trước 7 ngày, lịch và mốc xếp trước từ vựng | chặng 1 |
| 5 | Từ vựng và hạn nộp chung một kiểu thông báo (đo) | quen tay gạt, gạt luôn nhắc quan trọng | hai kênh thông báo riêng | chặng 1 |
| 6 | Đăng nhập Google trong app chưa nói cách làm (đo) | Google chặn đăng nhập trong khung web của app | dùng đăng nhập Google gốc của Android | chặng 2 |
| 7 | Chưa có khóa ký cố định cho bản cài (đo) | đổi khóa là phải gỡ app cài lại, mất dữ liệu chưa đồng bộ | tạo một khóa, cất ở GitHub Secrets và một bản riêng | chặng 1 |
| 8 | Không có sao lưu, xuất dữ liệu (đo) | hỏng máy chủ là mất hết | nút xuất ra một tệp, tự xuất hằng tuần | chặng 2 |
| 9 | Không có "môn học" và "học kỳ" (đo) | đầu kỳ nhập từng buổi; ghi chú, hạn không gom theo môn; điểm danh sau này không có chỗ bám | thêm môn, học kỳ, tuần nghỉ; nhập theo tiết | cần duyệt phạm vi |
| 10 | Hạn đến từ tin nhắn mà phải gõ lại (đoán) | lười nhập rồi bỏ app | nút Chia sẻ từ Zalo sang Ghi nhanh | sau đợt 1 |

## Từ vựng
| # | Chỗ yếu (đều đã đo trên 6.024 từ đã soạn) | Đề xuất |
|---|---|---|
| 1 | Bảng `vocab_words` không có chỗ lưu lịch ôn, dù ôn giãn cách đã duyệt | thêm nhật ký ôn (từ, ngày, nhớ hay quên), tính lịch từ đó |
| 2 | Mỗi từ đúng 1 ví dụ; 1.892 từ nhiều nghĩa chỉ minh họa được một nghĩa | mỗi nghĩa một câu, làm cho cấp A và B1 trước |
| 3 | Câu ví dụ trung bình 5,1 từ, cấp C cũng 5,0 | câu dài dần theo cấp: A 5 đến 8, B 8 đến 14, C 12 đến 20 từ |
| 4 | Collocation không có câu ví dụ; có từ 123 cụm, 2.054 từ chỉ 1 đến 2 cụm | chọn 5 cụm hay dùng nhất, mỗi cụm một câu ngắn |
| 5 | Tra `went`, `bought`, `children` không ra | thêm bảng dạng biến đổi |
| 6 | Không có `because`, `should`, `must`, `something` | thêm khoảng 150 từ chức năng vào phần tra và ngữ pháp, không đưa vào từ mỗi ngày |
| 7 | Thiếu 21 trên 57 từ lập trình thử (`variable`, `array`, `token`...); `class`, `object`, `method` thiếu nghĩa lập trình | chủ đề Lập trình web khoảng 200 từ (sau thành bộ CNTT riêng) |
| 8 | 723 phrasal verb chỉ có nghĩa tiếng Anh | dịch loại hay gặp, bỏ loại hiếm |
| 9 | Họ từ còn cặp gượng (`warn` ra `warner` "máy báo") | soát họ từ của cấp A và B1 |
| 10 | Chưa ai ngoài người soạn kiểm tra | nhờ giảng viên soát 200 từ chọn ngẫu nhiên |

Quá nhiều từ: 5 từ mỗi ngày thì cấp A và B1 (4.215 từ) đã hết 2 năm 4 tháng. Đề xuất dừng soạn thêm B2 và C, làm sâu cấp A và B1.

## Đã làm tới đâu (30/12)
| Mục từ vựng | Tình trạng |
|---|---|
| 1 nhật ký ôn | xong đặc tả |
| 2 mỗi nghĩa một câu | xong cấp A, B1 |
| 3 câu dài dần theo cấp | câu mới soạn theo hướng này; 6.024 câu cũ chưa viết lại |
| 4 cụm hay dùng kèm câu | xếp xong thứ tự; 2.766 trên 10.565 lượt cụm có câu |
| 5, 6, 7 dạng biến đổi, từ chức năng, Lập trình web | xong |
| 8, 9 phrasal verb, họ từ | xong cấp A, B1 |
| 10 người ngoài soát 200 từ | chưa, cần nhờ giảng viên |

App: mục 1 đã có bản cài, qua máy ảo, chờ thử trên điện thoại thật. "Chặng" trong bảng trên là cách chia cũ; thứ tự đang dùng ở `KE-HOACH-DOT-1.md`. Mục 2 đến 9 mới xong đặc tả, chưa có mã.

## Giao diện đã đủ thông minh chưa (30/12, chiều)
Chưa. Đã sửa ngay: danh sách cố định, giờ chỉ tới ngày, nhắc chỉ 3 mức, giờ kết thúc không đi theo giờ bắt đầu, việc không xếp theo giờ, web để trống nửa màn. Còn lại, chờ duyệt:

| # | Còn thiếu | Bằng chứng | Đề xuất |
|---|---|---|---|
| 1 | Màn học kỳ và môn chưa vẽ | đã duyệt 30/12, chưa có khung | vẽ trước khi viết mã Lịch; chọn môn thì tự điền nhãn, phòng |
| 2 | Bước có thể rơi vào giờ học, giờ dạy | bản vẽ: bước 20:00 ngày 29/12 nằm trong buổi dạy 18:00–20:30 | trùng thì đề xuất giờ sau khi tan, bấm mới đổi |
| 3 | Mức nhắc giống nhau cho mọi nhãn | buổi mới luôn là 30 phút | nhớ mức nhắc dùng gần nhất của từng nhãn |
| 4 | Bước lỡ chỉ hiện đỏ | mới có luật cho việc lỡ | nhắc tối hỏi lại cả bước: Xong hoặc Dời |
