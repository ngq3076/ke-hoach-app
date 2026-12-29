# vocab: Từ vựng hôm nay

Trạng thái: **đặc tả đã duyệt 29/12**, làm sau khi nhắc hẹn chạy được. Kho từ và phần liên kết đã dựng, chưa viết mã app.

## Mục đích
Mỗi ngày đưa vài từ tiếng Anh theo chủ đề bạn chọn, kèm nghĩa, họ từ, ví dụ và lưu ý; thấy ngay ở màn khoá hoặc khi mở app.

## Màn hình
| Artboard | Có gì |
|---|---|
| `VocabToday` | Từ của hôm nay, xếp theo chủ đề. Mỗi từ: phiên âm, nghĩa chính, họ từ, dấu "có lưu ý". Nút Nghe, Đã biết, Lưu |
| `VocabWord` | Một từ đầy đủ: nghĩa theo từ loại, bảng họ từ, ví dụ Anh và Việt, lưu ý, từ dễ nhầm, phrasal verb, collocation, "Báo nghĩa sai" |
| `VocabSettings` | Chủ đề (chọn nhiều hoặc ngẫu nhiên), số từ mỗi ngày, cấp độ, giờ nhắc, ẩn nghĩa ở màn khoá, gói đã tải |
| `VocabLock` | Thông báo trên màn khoá |
| `VocabCard` | Thẻ của tiện ích trên màn Hôm nay (không sửa màn của `today`) |

Web dùng cùng bố cục, chỉ rộng hơn (chưa vẽ riêng). Thêm một ô "Từ vựng hôm nay" ở màn `Tools`.

## Dữ liệu
Bảng riêng, đồng bộ qua Supabase:

| Bảng | Giữ gì |
|---|---|
| `vocab_settings` | chủ đề, số từ, cấp độ, giờ nhắc, ẩn nghĩa |
| `vocab_days` | ngày và danh sách từ của ngày đó |
| `vocab_words` | từ đã gặp: đang học, đã biết, đã lưu, báo sai |

**Kho từ** không nằm trong cơ sở dữ liệu. Đó là các tệp JSON trong `data/`: 8.230 từ, 15 chủ đề, 3 nhóm cấp (A, B, C). Trường `d` đánh dấu từ còn lấy nghĩa từ từ điển cũ.

**Phần liên kết** nằm riêng ở `data/links/`, mỗi tệp đi cùng một gói từ, tải khi mở chi tiết từ:

| Khóa | Là gì | Số lượng |
|---|---|---|
| `c` | từ dễ nhầm: mẹo, rồi từng từ kèm nghĩa | 1.010 từ |
| `v`, `s`, `u` | động từ bất quy tắc, số nhiều bất quy tắc, danh từ không đếm được | 120, 30, 82 từ |
| `g`, `e` | mẫu câu và giới từ đi kèm; lỗi người Việt hay mắc | 164, 69 mục |
| `o` | từ trái nghĩa | 663 từ |
| `p`, `pn` | phrasal verb; `pn` cụm đầu là hay gặp | 764 động từ, 2.320 cụm |
| `k`, `kn` | collocation; `kn` cụm đầu là hay gặp | 1.630 từ |

**Giữ app nhẹ** (số đo trên bản kho hiện tại):

| Phần | Dung lượng (đã nén) |
|---|---|
| Đi kèm app: 120 từ khởi đầu và mục lục | khoảng 16 KB |
| Một gói tải thêm (tối đa 200 từ) | khoảng 13 KB, lớn nhất 30 KB |
| Nếu tải hết 65 gói | khoảng 0,8 MB (2,5 MB trên máy) |
| Phần liên kết | khoảng 0,2 MB cho cả kho, tệp lớn nhất 35 KB |

- Gói để ở Supabase Storage (bucket công khai `vocab`, tạo trong file migration). Chỉ tải gói sắp dùng, giữ lại trên máy, xóa được trong cài đặt.
- Mục lục có mã nội dung từng gói: kho được sửa thì app chỉ tải lại gói đã đổi, không phải cài lại.
- Mã và màn của tiện ích chỉ nạp khi mở.
- Phương án đơn giản hơn: gói sẵn cả kho vào app, nặng thêm khoảng 0,8 MB, không cần mạng.

Không đọc bảng nào của tiện ích khác.

## Luật
**Chọn từ**
- Mặc định: 5 từ một ngày (chỉnh 1 đến 30), cấp B, chủ đề ngẫu nhiên.
- "Ngẫu nhiên": mỗi ngày lấy một chủ đề. "Tự chọn": chia đều số từ cho các chủ đề đã chọn.
- Trong chủ đề: từ dễ trước; cùng cấp thì từ đã soạn tay trước, từ có dấu `d` sau cùng, rồi mới xét độ hay gặp. Không lặp từ đã đưa ra hoặc đã bấm "Đã biết".
- Chọn sẵn 30 ngày và lưu trên máy, để thông báo có chữ cả khi mất mạng hay lâu không mở app. Đổi cài đặt thì chọn lại từ ngày mai.
- Sau ngày cuối đã chọn, có một lời nhắc "mở app để nhận từ mới", không im lặng.
- "Đã biết" đổi ngay một từ khác cùng chủ đề.
- Hết từ ở chủ đề hoặc cấp đã chọn: báo và gợi ý cấp kế tiếp, không tự đổi.

**Hiện từ**
- Mỗi ngày một thông báo lúc giờ đã chọn (mặc định 07:00), thấy ở màn khoá. Ghi tối đa 5 từ, còn lại là "và N từ nữa". Chạm để mở.
- Có tùy chọn ẩn nghĩa ở màn khoá để tự đoán.
- Từ dễ nhầm luôn hiện ngay dưới nghĩa, kèm mẹo; bấm vào từ đó thì mở từ đó.
- Mục "Cách dùng": dạng bất quy tắc, không đếm được, mẫu câu, trái nghĩa, lỗi hay mắc (ghi rõ Sai và Đúng, không chỉ dùng màu).
- Phrasal verb và collocation: hiện phần hay gặp trước, "Xem tất cả" mở phần còn lại. Cụm chỉ có nghĩa tiếng Anh thì ghi nghĩa tiếng Anh.
- Mở app: thẻ "Từ vựng hôm nay" trên màn Hôm nay.
- Tắt quyền thông báo: thẻ vẫn có, cài đặt hiện cách bật lại.
- Widget màn khoá để sau (Android mới có, tùy hãng máy).

**Khác**
- Nghe phát âm bằng giọng có sẵn trên máy (không tải tệp âm thanh). Android dùng `@capacitor-community/text-to-speech`. Máy không có giọng tiếng Anh thì chỉ cách cài.
- Không gọi AI, không tốn phí theo lượt.
- "Báo nghĩa sai" ghi lại từ đó để sửa ở bản kho sau.

**Cần ở lõi:** `reminders` đặt được thông báo lặp theo ngày với nội dung dài nhiều dòng, và mở đúng màn khi chạm. Lõi chưa viết, nên đưa luôn vào khi viết.

## Chất lượng kho từ
- Đã soạn tay 5.100 từ, từ nào cũng có câu ví dụ trọn vẹn kèm dịch: toàn bộ cấp A, khoảng 1.180 từ B1, 1.070 từ B2, 735 từ C. Tính theo độ hay gặp trong tiếng Anh nói, phần này phủ 96,9% (trước ngày 29/12 là 89,6%).
- Còn khoảng 3.120 từ (dấu `d`) dùng nghĩa từ điển cũ: ví dụ thường là mảnh câu, văn phong cổ. Soạn tiếp ở `build/core-b.vi.txt`, B1 trước (khoảng 910 từ).
- Từ nào cũng có ví dụ; 84% có kèm câu dịch tiếng Việt.
- Nghĩa còn cũ, lệch hoặc khó đọc (lấy mẫu ngẫu nhiên): cấp B khoảng 3 đến 5 trên 100 từ, cấp C khoảng 1 trên 20.
- Họ từ: đã chặn hơn 180 cặp trông giống nhưng khác nghĩa (let/letter, take/mistake) ở `families.json`; 59% số từ có (số còn lại dữ liệu không nối được từ nào). Lưu ý riêng: 366 từ, phần lớn là cặp dễ nhầm.
- Từ đọc khác nhau theo từ loại (desert, record, close...): 48 từ có phiên âm soạn tay trong `build/homographs.json`; trường `ip` giữ cách đọc từng từ loại.
- Phiên âm: 98% số từ. Phần từ điển nguồn ghi sai hoặc thiếu lấy từ CMUdict (giọng Mỹ), nên có chỗ kiểu Anh, có chỗ kiểu Mỹ.
- Liên kết: 391 nhóm dễ nhầm, 925 phrasal verb và 2.430 collocation soạn tay, chưa có người bản ngữ soát. Phần lấy từ từ điển (643 phrasal verb, 2.456 cụm) đã bỏ cụm không ai dùng, nhưng khoảng 1 trên 10 cụm nghĩa còn cũ hoặc gượng. 732 phrasal verb chỉ có nghĩa tiếng Anh.
- Không có danh sách nào là "đủ hết": từ chưa có collocation nghĩa là chưa có dữ liệu, không phải là không có.
- `do`, `have` không có mục riêng (kho bỏ trợ động từ); cụm của chúng hiện ở từ đi kèm, ví dụ `homework`.
- Nghĩa tiếng Việt lấy một phần từ từ điển chưa rõ giấy phép: dùng riêng thì được, phát hành công khai phải thay. Chi tiết ở `build/SOURCES.md`.

## Đề xuất thêm (chờ bạn chọn)
Chưa nằm trong luật ở trên. Màn minh hoạ: `VocabReview`, `VocabSearch`, `VocabDrip`.

| # | Tính năng | Bạn được gì | Công làm | Mình đề xuất |
|---|---|---|---|---|
| 1 | Ôn lại giãn cách | Từ đã học quay lại đúng lúc sắp quên (thuật toán FSRS, thư viện `ts-fsrs`, khoảng 13 KB nén). Mỗi ngày gồm từ mới và từ đến hạn; bạn chỉ bấm Nhớ hoặc Quên | vừa | làm ngay |
| 2 | Câu hỏi ôn lấy từ chính kho | Chọn dạng đúng trong họ từ, chọn giữa cặp dễ nhầm, điền vào câu ví dụ, nghe rồi gõ. Không gọi AI | vừa | làm ngay, cùng số 1 |
| 3 | Rải từ trong ngày, có nút trên thông báo | Thay một thông báo gộp bằng mỗi lần một từ, rải đều trong giờ bạn chọn (mặc định 07:00 đến 21:00). Nút "Đã biết", "Xem" mở app và ghi nhận | nhỏ | làm ngay |
| 4 | Tra từ và sổ từ riêng | Cả kho thành từ điển; ghi nhanh một từ gặp ở lớp là có sẵn nghĩa, họ từ, ví dụ. Cần thêm mục lục tra khoảng 37 KB nén | vừa | làm ngay |
| 5 | Chủ đề "Lập trình web" | Khoảng 150 thuật ngữ (deploy, cache, commit, render...) với nghĩa trong ngữ cảnh lập trình | nhỏ (soạn dữ liệu) | làm nếu bạn cần |
| 6 | Dán đoạn văn, lọc từ khó | Dán tài liệu tiếng Anh, app chỉ ra từ trên cấp của bạn, chọn để thêm vào sổ | vừa | để sau |
| 7 | Widget màn hình chính | Từ của ngày ngay ngoài màn hình, phải viết thêm mã Android | lớn | để sau |
| 8 | Chấm phát âm | Đọc vào máy rồi so bằng nhận giọng nói, độ chính xác hạn chế | vừa | để sau |

Không nên làm: bảng xếp hạng, chuỗi ngày bắt buộc, AI sinh ví dụ hằng ngày (tốn phí mà kho đã đủ ví dụ).

**Vì sao ôn lại đứng đầu:** tổng hợp 48 thí nghiệm (Kim và Webb, 2022, tạp chí Language Learning) cho thấy học giãn cách giúp học ngoại ngữ ở mức trung bình đến lớn; giãn dài hơn thì nhớ lâu hơn. Chỉ đưa từ mới mỗi ngày mà không ôn là thiếu phần này.

## Kiểm thử
Kho từ: `node build/check-data.mjs` (cấu trúc, trùng từ, dung lượng, ca mẫu `hard`/`hardly`). Dựng lại: `bash build/fetch-sources.sh <thư mục mới>` rồi `node build/build.mjs --src <thư mục đó>`, rồi `node build/build-links.mjs --src <thư mục đó>`. Thêm từ dễ nhầm hay cụm mới: sửa ba tệp `*.vi.txt` trong `build/` rồi chạy lại bước cuối.

Khi có mã, thử trên điện thoại thật:
- bình thường; chưa chọn chủ đề; chọn 1 từ và 30 từ;
- qua ngày, qua tuần, đổi múi giờ, chỉnh giờ nhắc sát giờ hiện tại;
- mất mạng khi cần gói mới; tải dở rồi mở lại;
- hết từ trong một chủ đề; bấm "Đã biết" liên tiếp;
- tắt quyền thông báo; app đã đóng; máy khởi động lại;
- không có giọng đọc tiếng Anh;
- đổi cài đặt trên web thì điện thoại thấy.

## Lịch sử
- 27/12/2026: tạo. Dựng kho 8.140 từ, viết đặc tả, vẽ 5 màn trên bảng khung sườn (chờ duyệt).
- 27/12/2026: bổ sung ví dụ cho mọi từ, thêm lưu ý, nới lịch thông báo thành 30 ngày, thêm mục đề xuất và 3 màn minh hoạ.
- 29/12/2026: thêm từ dễ nhầm, phrasal verb, collocation (`data/links/`); vẽ lại màn chi tiết từ; sửa phiên âm các từ có hai cách đọc.
- 29/12/2026: duyệt kho theo góc nhìn dạy học: soạn lại từ cấp B hay gặp, thêm 90 từ thiếu, thêm mục Cách dùng, bỏ nghĩa cổ, ví dụ lỗi thời và họ từ sai.
