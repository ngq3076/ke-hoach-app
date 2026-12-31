# vocab: Học tiếng Anh

Trạng thái: **đặc tả đã duyệt 29/12, đổi 31/12**. Chặng 1 (màn học) và chặng 2 (widget, thông báo) của đợt 1. Kho từ đã dựng, chưa viết mã app.

## Mục đích
Mỗi ngày đưa vài từ tiếng Anh mới, chia hai mục đứng riêng trong cùng một tiện ích:

| Mục | Từ mới mỗi ngày | Kho | Mức |
|---|---|---|---|
| **Tiếng Anh** | New Vocab | 6.025 từ, 20 chủ đề đời sống | A, B, C |
| **Chuyên ngành CNTT** | New IT Vocab | 917 từ, 20 chủ đề trong 5 nhóm | cơ bản, trong nghề, chuyên sâu |

Hai mục có số từ, mức, chủ đề, sổ đã biết và lịch ôn riêng. Tắt một mục không ảnh hưởng mục kia.

## Màn hình
Bấm thử: hàng "Học tiếng Anh" trên bảng giao diện chi tiết. Nguồn: `docs/thiet-ke/chi-tiet/nguon/vocab/`, dựng bằng `dung-tu-vung.mjs`.

| Khung | Có gì |
|---|---|
| `English` | Trang chính, mở ở mục Tiếng Anh: chuyển hai mục, ô tra từ chung, New Vocab, danh sách chủ đề |
| `EnglishIT` | Cùng trang, mở ở mục Chuyên ngành CNTT: New IT Vocab, chủ đề xếp theo nhóm |
| `VocabWord` | Một từ: nghĩa kèm câu tiếng Anh, dễ nhầm, ngữ pháp, họ từ, phrasal verb, cụm từ; lối sang nghĩa ở mục kia nếu có |
| `EnglishSettings` | Số từ mỗi ngày, mức, chủ đề cho từng mục; các giờ nhắc trong ngày; ẩn nghĩa trên thông báo |
| `EnglishCard` | Thẻ trên màn Hôm nay, mỗi mục một dòng (không sửa màn của `today`) |

Còn dùng bản khung sườn cũ ở `docs/thiet-ke/man-hinh/`: `VocabReview` (ôn), `VocabSearch` (sổ từ), `VocabDrip` (rải từ). `VocabToday`, `VocabSettings`, `VocabCard`, `VocabWord`, `VocabLock` (thông báo gộp) ở thư mục đó đã được thay.

Chưa vẽ: minigame (chặng 1), widget (chặng 2).

Web dùng cùng bố cục, chỉ rộng hơn (chưa vẽ riêng).

## Dữ liệu
Bảng riêng, đồng bộ qua Supabase. Cột `bo` ghi từ thuộc mục nào: `en` hoặc `it`. Một chữ có ở cả hai mục (branch, thread) được học và ôn riêng, vì nghĩa khác nhau.

| Bảng | Giữ gì |
|---|---|
| `vocab_settings` | theo từng `bo`: số từ, mức, chủ đề; chung: danh sách giờ nhắc, ẩn nghĩa |
| `vocab_days` | ngày, `bo`, danh sách từ của ngày đó |
| `vocab_words` | `bo`, từ đã gặp: đang học, đã biết, đã lưu, báo sai |
| `vocab_reviews` | nhật ký ôn, chỉ thêm không sửa: `bo`, từ, lúc ôn, nhớ hay quên. Lịch ôn tính lại từ nhật ký, nên hai máy ôn lúc mất mạng vẫn gộp được |

**Kho từ** là repo riêng (`ngq3076/dictionary`, đọc README ở đó; app tải `kho/moi-nhat.json` qua jsDelivr), không nằm trong mã tiện ích. Sửa nghĩa, câu, phiên âm thì không đụng thư mục này. Tiện ích chỉ biết định dạng ghi ở mục "Định dạng" của README đó.

**Giữ app nhẹ:** kho nằm trên mạng, app tải nền một lần rồi đọc trên máy. Bản xuất là thư mục `kho/` của repo `ngq3076/dictionary`: bộ tiếng Anh 14 gói, bộ CNTT 20 gói (mỗi chủ đề một gói), cả hai khoảng 0,84 MB nén, mỗi gói đã gộp sẵn phần liên kết. Số đo, thứ tự tải, nơi đặt: `docs/TOI-UU.md`.

- Tắt mục nào thì không tải kho của mục đó.
- App chỉ mang theo 120 từ mẫu (khoảng 18 KB) để dùng được ngay khi chưa có mạng.
- Tên gói có mã nội dung: kho được sửa thì chỉ tải lại gói đã đổi, không phải cài lại app.
- Mã và màn của tiện ích chỉ nạp khi mở. Xóa kho trên máy được trong cài đặt.

Không đọc bảng nào của tiện ích khác.

## Luật
**Chọn từ**
- Mỗi mục tự chọn số từ (0 đến 30, 0 là tắt mục đó), mức và chủ đề. Mặc định: 3 New Vocab cấp B, New IT Vocab tắt, chủ đề ngẫu nhiên. Bản vẽ để 5 và 3 làm ví dụ.
- Các luật dưới đây tính riêng cho từng mục.
- "Ngẫu nhiên": mỗi ngày lấy một chủ đề. "Tự chọn": chia đều số từ cho các chủ đề đã chọn.
- Trong chủ đề: từ dễ trước; cùng cấp thì xét độ hay gặp. Không lặp từ đã đưa ra hoặc đã bấm "Đã biết".
- Chọn sẵn 30 ngày và lưu trên máy, để thông báo có chữ cả khi mất mạng hay lâu không mở app. Đổi cài đặt thì chọn lại từ ngày mai.
- Sau ngày cuối đã chọn, có một lời nhắc "mở app để nhận từ mới", không im lặng.
- "Đã biết" đổi ngay một từ khác cùng chủ đề.
- Từ mang dấu `d` không được đưa vào "từ mỗi ngày", chỉ tra được, cho tới khi soạn xong.
- Hết từ ở chủ đề hoặc cấp đã chọn: báo và gợi ý cấp kế tiếp, không tự đổi.

**Hiện từ**
- Câu ví dụ chỉ có tiếng Anh. Nghĩa của từ và của cụm bằng tiếng Việt.
- Từ dễ nhầm luôn hiện ngay dưới nghĩa, kèm mẹo; nằm ở nhiều nhóm thì hiện ở cả các nhóm (người dùng muốn gặp lại cho dễ nhớ); bấm vào từ đó thì mở từ đó.
- Mục "Cách dùng": dạng bất quy tắc, không đếm được, mẫu câu, trái nghĩa, lỗi hay mắc (ghi rõ Sai và Đúng, không chỉ dùng màu).
- Từ có ở cả hai mục thì trang chi tiết có một dòng dẫn sang nghĩa ở mục kia.
- Phrasal verb và collocation: hiện phần hay gặp trước, "Xem tất cả" mở phần còn lại. Cụm chỉ có nghĩa tiếng Anh thì ghi nghĩa tiếng Anh.
- Mở app: thẻ "Học tiếng Anh" trên màn Hôm nay, mỗi mục đang bật một dòng.
- Tắt quyền thông báo: thẻ vẫn có, cài đặt hiện cách bật lại.
- Widget nằm ở màn hình chính. Widget trên màn khoá để sau (Android mới có, tùy hãng máy).

**Từ ra ngoài app** (chặng 2)
- **Giờ nhắc:** người dùng tự đặt, thêm và bỏ từng giờ, chính xác tới phút, tối đa 12 giờ mỗi ngày (đề xuất). Mặc định 08:00, 12:15, 20:30. Bỏ hết là tắt thông báo; widget và thẻ vẫn có.
- Mỗi giờ một từ, hiện nổi, không gộp danh sách. Lấy từ chưa bấm trước, hết thì tới từ đến hạn ôn, không còn gì thì giờ đó im lặng.
- Số từ nhiều hơn số giờ thì phần dư vẫn học được trên widget và trong app.
- Thông báo: từ, nghĩa, một câu tiếng Anh; hai nút Nhớ, Quên; chạm để mở từ. Bật "Ẩn nghĩa" thì chỉ hiện từ và câu.
- Widget: một từ kèm câu, che nghĩa, chạm để hiện, rồi bấm Nhớ hoặc Quên thì sang từ kế.
- Bấm trên widget hay thông báo **không mở app**: ghi vào hàng chờ trên máy, lần mở app sau gộp vào nhật ký ôn. Phần này phải viết riêng cho Android.
- Không làm bản tin buổi sáng.

**Khác**
- Nghe phát âm bằng giọng có sẵn trên máy (không tải tệp âm thanh). Android dùng `@capacitor-community/text-to-speech`. Máy không có giọng tiếng Anh thì chỉ cách cài.
- Không gọi AI, không tốn phí theo lượt.
- "Báo nghĩa sai" ghi lại từ đó để sửa ở bản kho sau.

**Cần ở lõi:** `reminders` đặt được thông báo có giờ và nội dung riêng cho từng từ, nút bấm xử lý không mở app, và mở đúng màn khi chạm; `data` lưu được bảng của tiện ích trên máy. Lõi chưa viết, nên đưa luôn vào khi viết.

## Tính năng thêm
Số 1 đến 4 duyệt 29/12, số 7 duyệt 31/12. Màn minh hoạ: `VocabReview`, `VocabSearch`, `VocabDrip`.

| # | Tính năng | Bạn được gì | Công làm | Mình đề xuất |
|---|---|---|---|---|
| 1 | Ôn lại giãn cách | Từ đã học quay lại đúng lúc sắp quên (thuật toán FSRS, thư viện `ts-fsrs`, khoảng 13 KB nén). Mỗi ngày gồm từ mới và từ đến hạn; bạn chỉ bấm Nhớ hoặc Quên | vừa | làm ngay |
| 2 | Minigame: câu hỏi ôn lấy từ chính kho | Chọn dạng đúng trong họ từ, chọn giữa cặp dễ nhầm, điền vào câu ví dụ, nghe rồi gõ. Không gọi AI | vừa | chặng 1 làm một dạng, thêm dần sau |
| 3 | Rải từ trong ngày, có nút trên thông báo | Mỗi lần một từ vào giờ bạn đặt; luật ở mục "Từ ra ngoài app" | vừa | chặng 2 |
| 4 | Tra từ và sổ từ riêng | Cả kho thành từ điển; ghi nhanh một từ gặp ở lớp là có sẵn nghĩa, họ từ, ví dụ. Cần thêm mục lục tra khoảng 37 KB nén | vừa | làm ngay |
| 5 | Tiếng Anh chuyên ngành CNTT | mục riêng, 917 từ | xong phần dữ liệu 30/12 | đã duyệt, thay chủ đề "Lập trình web" |
| 6 | Dán đoạn văn, lọc từ khó | Dán tài liệu tiếng Anh, app chỉ ra từ trên cấp của bạn, chọn để thêm vào sổ | vừa | để sau |
| 7 | Widget màn hình chính | Từ của ngày ngay ngoài màn hình, phải viết thêm mã Android | lớn | chặng 2 |
| 8 | Chấm phát âm | Đọc vào máy rồi so bằng nhận giọng nói, độ chính xác hạn chế | vừa | để sau |

Không nên làm: bảng xếp hạng, chuỗi ngày bắt buộc, AI sinh ví dụ hằng ngày (tốn phí mà kho đã đủ ví dụ).

**Vì sao ôn lại đứng đầu:** tổng hợp 48 thí nghiệm (Kim và Webb, 2022, tạp chí Language Learning) cho thấy học giãn cách giúp học ngoại ngữ ở mức trung bình đến lớn; giãn dài hơn thì nhớ lâu hơn. Chỉ đưa từ mới mỗi ngày mà không ôn là thiếu phần này.

## Kiểm thử
Khi có mã, thử trên điện thoại thật:
- bình thường; chưa chọn chủ đề; chọn 0, 1 và 30 từ ở từng mục; tắt một mục, tắt cả hai;
- qua ngày, qua tuần, đổi múi giờ, chỉnh giờ nhắc sát giờ hiện tại; bỏ hết giờ nhắc; số từ nhiều hơn và ít hơn số giờ;
- bấm Nhớ, Quên trên widget và thông báo khi app đã tắt, rồi mở app xem có gộp đúng không;
- mất mạng khi cần gói mới; tải dở rồi mở lại;
- hết từ trong một chủ đề; bấm "Đã biết" liên tiếp;
- tắt quyền thông báo; app đã đóng; máy khởi động lại;
- không có giọng đọc tiếng Anh;
- đổi cài đặt trên web thì điện thoại thấy.

## Chia nhỏ trong thư mục
Mỗi phần một thư mục con, sửa phần nào chỉ mở phần đó:

| Thư mục | Lo việc gì |
|---|---|
| `kho/` | tải, cất và đọc kho từ trên máy; nơi duy nhất biết định dạng kho |
| `hoc/` | chọn từ mỗi ngày cho hai mục, trang chính, màn chi tiết từ, cài đặt |
| `on/` | lịch ôn giãn cách, câu hỏi ôn |
| `tra/` | tra từ, sổ từ |

`hoc`, `on`, `tra` chỉ lấy từ qua `kho/`, không gọi lẫn nhau.

## Lịch sử
- 27/12/2026: tạo, viết đặc tả, vẽ màn.
- 29/12/2026: vẽ lại màn chi tiết từ; duyệt đặc tả.
- 30/12/2026: thêm bảng nhật ký ôn; tách kho từ sang `noi-dung/kho-tu/`, chia tiện ích thành 4 phần con. Lịch sử cũ của kho nằm ở README của kho.
- 30/12/2026: kho từ chuyển sang repo `dictionary`.
- 30/12/2026: đổi tên thành Học tiếng Anh, chia hai mục Tiếng Anh và Chuyên ngành CNTT, New Vocab và New IT Vocab; câu ví dụ chỉ tiếng Anh; vẽ lại 5 màn với dữ liệu thật.
- 30/12/2026: giao diện theo quy chuẩn gọn, bỏ chữ giải thích.
- 31/12/2026: lên chặng 1 và 2; giờ nhắc là danh sách tự đặt; bỏ thông báo gộp 07:00; thêm widget, minigame; mặc định 3 từ. Màn cài đặt vẽ lại phần giờ nhắc.
