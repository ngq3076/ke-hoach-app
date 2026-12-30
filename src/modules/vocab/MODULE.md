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
| `vocab_reviews` | nhật ký ôn, chỉ thêm không sửa: từ, lúc ôn, nhớ hay quên. Lịch ôn tính lại từ nhật ký, nên hai máy ôn lúc mất mạng vẫn gộp được |

**Kho từ** không nằm trong cơ sở dữ liệu. Đó là các tệp JSON trong `data/`: 8.306 từ, 21 chủ đề, 3 nhóm cấp (A, B, C). Trường `d` đánh dấu từ còn lấy nghĩa từ từ điển cũ.

Mỗi nghĩa có câu riêng (cấp A, B1): `i` là nghĩa của câu chính trong `x`, `y` là câu của các nghĩa còn lại. `"v1"` là nghĩa thứ hai của động từ, đếm từ 0. Từ chỉ có một nghĩa thì không có `i`, `y`.

Ba tệp phụ:

| Tệp | Là gì |
|---|---|
| `lap-trinh.json` | 208 từ chủ đề Lập trình web, nghĩa và câu trong ngữ cảnh lập trình. Từ nào trong gói có `it` thì màn chi tiết thêm mục "Trong lập trình" lấy từ đây. Chủ đề này học theo tệp, không theo cấp |
| `chuc-nang.json` | 155 từ chức năng (because, should, something, số đếm): chỉ để tra, không đưa vào từ mỗi ngày |
| `bien-doi.json` | dạng bất quy tắc trỏ về từ gốc (went, children, better) |

Tra từ dùng `build/tim-goc.mjs`: tìm nguyên dạng, rồi `bien-doi.json`, rồi bỏ đuôi (-s, -ed, -ing, -er, -est, -ly). Tra từ trong dữ liệu phải dùng `Map` hoặc `Object.hasOwn`: từ `constructor` trùng tên có sẵn của JavaScript.

App truyền thêm từ loại (tham số `loai`) để luật đuôi không đoán bừa: so sánh hơn, nhất chỉ về tính từ, trạng từ (miller không về mill); gốc một âm tiết phải gấp phụ âm (hoping về hope, không về hop); -es chỉ sau s, x, z, ch, sh, o (notes không về not); không đoán về từ chức năng (using không về us). Đối chiếu 30/12/2026 bằng `build/doi-chieu-dang.mjs` với MorphyNet và SCOWL: luật ra 99,8% dạng đều MorphyNet ghi (10.788 trên 10.811, phần thiếu là từ hiếm như hyphened); bảng ra 8.729 trên 8.737 cặp cả hai nguồn cùng ghi (thiếu blest, shod, landslid là dạng cổ hoặc hiếm). Trên 39.208 từ hay gặp không có trong kho, luật gợi ý 7.962 lần; 398 lần không nguồn nào ghi, đọc lướt thấy khoảng 20 cái sai và đều là tên riêng hay từ hiếm (homer, easter).

**Phần liên kết** nằm riêng ở `data/links/`, mỗi tệp đi cùng một gói từ, tải khi mở chi tiết từ:

| Khóa | Là gì | Số lượng |
|---|---|---|
| `c` | từ dễ nhầm: mẹo, rồi từng từ kèm nghĩa | 1.995 từ |
| `v`, `s`, `u` | động từ bất quy tắc, số nhiều bất quy tắc, danh từ không đếm được | 120, 30, 82 từ |
| `g`, `e` | mẫu câu và giới từ đi kèm; lỗi người Việt hay mắc | 164, 69 mục |
| `o` | từ trái nghĩa | 663 từ |
| `p`, `pn` | phrasal verb; `pn` cụm đầu là hay gặp | 806 động từ |
| `k`, `kn` | collocation; `kn` cụm đầu là soạn tay, xếp hay dùng trước | 4.267 từ |
| `kx` | câu ví dụ của 5 cụm đầu | 2.766 trên 10.565 lượt cụm |

**Giữ app nhẹ:** kho nằm trên mạng, app tải nền một lần rồi đọc trên máy. Bản xuất do `build/xuat-kho.mjs` tạo: 6.100 từ đã soạn, 14 gói và ba tệp phụ, khoảng 0,77 MB nén, mỗi gói đã gộp sẵn phần liên kết. Số đo, thứ tự tải, nơi đặt: `docs/TOI-UU.md`.

- App chỉ mang theo 120 từ mẫu (khoảng 18 KB) để dùng được ngay khi chưa có mạng.
- Tên gói có mã nội dung: kho được sửa thì chỉ tải lại gói đã đổi, không phải cài lại app.
- Mã và màn của tiện ích chỉ nạp khi mở. Xóa kho trên máy được trong cài đặt.

Không đọc bảng nào của tiện ích khác.

## Luật
**Chọn từ**
- Mặc định: 5 từ một ngày (chỉnh 1 đến 30), cấp B, chủ đề ngẫu nhiên.
- "Ngẫu nhiên": mỗi ngày lấy một chủ đề. "Tự chọn": chia đều số từ cho các chủ đề đã chọn.
- Trong chủ đề: từ dễ trước; cùng cấp thì xét độ hay gặp. Không lặp từ đã đưa ra hoặc đã bấm "Đã biết".
- Chọn sẵn 30 ngày và lưu trên máy, để thông báo có chữ cả khi mất mạng hay lâu không mở app. Đổi cài đặt thì chọn lại từ ngày mai.
- Sau ngày cuối đã chọn, có một lời nhắc "mở app để nhận từ mới", không im lặng.
- "Đã biết" đổi ngay một từ khác cùng chủ đề.
- Từ mang dấu `d` không được đưa vào "từ mỗi ngày", chỉ tra được, cho tới khi soạn xong.
- Hết từ ở chủ đề hoặc cấp đã chọn: báo và gợi ý cấp kế tiếp, không tự đổi.

**Hiện từ**
- Mỗi ngày một thông báo lúc giờ đã chọn (mặc định 07:00), thấy ở màn khoá. Ghi tối đa 5 từ, còn lại là "và N từ nữa". Chạm để mở.
- Có tùy chọn ẩn nghĩa ở màn khoá để tự đoán.
- Từ dễ nhầm luôn hiện ngay dưới nghĩa, kèm mẹo; nằm ở nhiều nhóm thì hiện ở cả các nhóm (người dùng muốn gặp lại cho dễ nhớ); bấm vào từ đó thì mở từ đó.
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

## Tiêu chí bắt buộc của kho từ
Người dùng yêu cầu ngày 29/12/2026: từ nào cũng phải đủ. `build/check-data.mjs` in số đo từng cấp và báo lỗi nếu cấp đã xong (hằng `DONE`) còn thiếu.

| Tiêu chí | Cách tính là đủ |
|---|---|
| Nghĩa đang dùng, soạn tay | không có dấu `d` |
| Câu ví dụ trọn vẹn có dịch | mọi từ; từ 30/12 là mỗi nghĩa một câu |
| Phiên âm, chủ đề cụ thể | mọi từ |
| Họ từ, collocation, phrasal verb (động từ) | có dữ liệu, hoặc từ nằm trong `build/da-xet.json` (đã xét, không ghi) |
| Từ dễ nhầm, lưu ý, lỗi hay mắc | rà theo nhóm; từ nào có thì ghi, chưa đánh dấu từng từ |

Đã xong: A1, A2, B1 (4.215 từ). B2 và C dừng soạn theo quyết định 30/12: 5 từ mỗi ngày thì A và B1 đủ hơn hai năm.

`da-xet.json` lập bằng cách xem lướt danh sách từ còn trống, chưa tra từng từ trong từ điển collocation.

## Chất lượng kho từ
- Đã soạn tay 6.100 từ, từ nào cũng có câu ví dụ trọn vẹn kèm dịch: toàn bộ cấp A và B1, 1.150 từ B2, 735 từ C.
- Còn 2.206 từ (dấu `d`) dùng nghĩa từ điển cũ: ví dụ thường là mảnh câu, văn phong cổ. Nếu soạn tiếp thì làm B2 trước, theo mẫu `build/core-b1.vi.txt`.
- 1.988 câu theo nghĩa (`cau-a1`, `cau-a2`, `cau-b1`) do AI soạn, máy kiểm đủ nghĩa và mẫu câu, chưa có người thứ hai soát.
- Câu của cụm (`kx`) máy ghép từ các câu đã soạn; các câu khớp không nguyên văn và thành ngữ đã đọc lại, 47 câu sai nghĩa bị loại (`cau-cum-sai.txt`). Cấp A, B1 còn 5.085 cụm chưa có câu.
- Từ nào cũng có ví dụ; 89% có kèm câu dịch tiếng Việt.
- Nghĩa còn cũ, lệch hoặc khó đọc (lấy mẫu ngẫu nhiên): cấp B khoảng 3 đến 5 trên 100 từ, cấp C khoảng 1 trên 20.
- Họ từ: đã chặn hơn 180 cặp trông giống nhưng khác nghĩa (let/letter, take/mistake) ở `families.json`; 57% số từ có. Cấp A, B1 chỉ giữ thành viên có nghĩa soạn tay (`ho-tu.vi.txt`), đã bỏ cặp sai như mug/mugger, mistake/taker. Lưu ý riêng: 366 từ, phần lớn là cặp dễ nhầm.
- Từ đọc khác nhau theo từ loại (desert, record, close...): 48 từ có phiên âm soạn tay trong `build/homographs.json`; trường `ip` giữ cách đọc từng từ loại.
- Phiên âm: 100% số từ, giọng Anh là chính (`ipa`), giọng Mỹ kèm theo (`us`) khi khác. `build/doi-chieu.py` so bản cũ với Britfone và ipa-dict (Anh, Mỹ) rồi bỏ phiếu: 6.767 từ khớp, 817 từ đã sửa (vd. `model`, `silence`, `lab` trước đây sai hẳn), 327 từ chỉ có một nguồn. Danh sách: `build/doi-chieu.tsv`. Lần so đó bỏ qua độ dài nguyên âm nên để lọt khoảng 185 từ (see /si/, blue /blʊ/, un- /ən/); đã sửa 30/12, `check-data.mjs` nay chặn. Soạn tay: `build/ipa-tay.json`.
- Nghĩa tự soạn đã so với từ điển Anh - Việt: 91% trùng từ khóa; 635 nghĩa không trùng đã đọc lại, đều là cách nói hiện nay, không phải nghĩa sai. Cấp độ khớp chiều giảm dần của tần suất (`wordfreq`).
- Liên kết: 855 nhóm dễ nhầm, 1.437 phrasal verb và 8.257 collocation soạn tay, chưa có người bản ngữ soát. Phần lấy từ từ điển (640 phrasal verb, 2.289 cụm) đã bỏ cụm không ai dùng, nhưng khoảng 1 trên 10 cụm nghĩa còn cũ hoặc gượng. 198 phrasal verb (cấp B2, C) chỉ có nghĩa tiếng Anh; ở cấp A, B1 loại hay gặp đã dịch, loại hiếm đã bỏ.
- Không có danh sách nào là "đủ hết": từ chưa có collocation nghĩa là chưa có dữ liệu, không phải là không có.
- Nghĩa tiếng Việt lấy một phần từ từ điển chưa rõ giấy phép: dùng riêng thì được, phát hành công khai phải thay. Chi tiết ở `build/SOURCES.md`.

## Đề xuất thêm (chờ bạn chọn)
Chưa nằm trong luật ở trên. Màn minh hoạ: `VocabReview`, `VocabSearch`, `VocabDrip`.

| # | Tính năng | Bạn được gì | Công làm | Mình đề xuất |
|---|---|---|---|---|
| 1 | Ôn lại giãn cách | Từ đã học quay lại đúng lúc sắp quên (thuật toán FSRS, thư viện `ts-fsrs`, khoảng 13 KB nén). Mỗi ngày gồm từ mới và từ đến hạn; bạn chỉ bấm Nhớ hoặc Quên | vừa | làm ngay |
| 2 | Câu hỏi ôn lấy từ chính kho | Chọn dạng đúng trong họ từ, chọn giữa cặp dễ nhầm, điền vào câu ví dụ, nghe rồi gõ. Không gọi AI | vừa | làm ngay, cùng số 1 |
| 3 | Rải từ trong ngày, có nút trên thông báo | Thay một thông báo gộp bằng mỗi lần một từ, rải đều trong giờ bạn chọn (mặc định 07:00 đến 21:00). Nút "Đã biết", "Xem" mở app và ghi nhận | nhỏ | làm ngay |
| 4 | Tra từ và sổ từ riêng | Cả kho thành từ điển; ghi nhanh một từ gặp ở lớp là có sẵn nghĩa, họ từ, ví dụ. Cần thêm mục lục tra khoảng 37 KB nén | vừa | làm ngay |
| 5 | Chủ đề "Lập trình web" | 208 từ với nghĩa trong ngữ cảnh lập trình | xong phần dữ liệu 30/12 | đã duyệt |
| 6 | Dán đoạn văn, lọc từ khó | Dán tài liệu tiếng Anh, app chỉ ra từ trên cấp của bạn, chọn để thêm vào sổ | vừa | để sau |
| 7 | Widget màn hình chính | Từ của ngày ngay ngoài màn hình, phải viết thêm mã Android | lớn | để sau |
| 8 | Chấm phát âm | Đọc vào máy rồi so bằng nhận giọng nói, độ chính xác hạn chế | vừa | để sau |

Không nên làm: bảng xếp hạng, chuỗi ngày bắt buộc, AI sinh ví dụ hằng ngày (tốn phí mà kho đã đủ ví dụ).

**Vì sao ôn lại đứng đầu:** tổng hợp 48 thí nghiệm (Kim và Webb, 2022, tạp chí Language Learning) cho thấy học giãn cách giúp học ngoại ngữ ở mức trung bình đến lớn; giãn dài hơn thì nhớ lâu hơn. Chỉ đưa từ mới mỗi ngày mà không ôn là thiếu phần này.

## Kiểm thử
Kho từ: `node build/check-data.mjs` (cấu trúc, trùng từ, dung lượng, ca mẫu `hard`/`hardly`). Dựng lại: `bash build/fetch-sources.sh <thư mục mới>` rồi `node build/build.mjs --src <thư mục đó>`, rồi `node build/build-links.mjs --src <thư mục đó>`. Đối chiếu phiên âm lại từ đầu: `bash build/fetch-doi-chieu.sh <thư mục 2>`, `build.mjs --tho`, `python3 build/doi-chieu.py --src <thư mục 2>`, rồi dựng lại như trên. Đối chiếu phần tra dạng biến đổi: `node build/doi-chieu-dang.mjs --src <thư mục nguồn>` (chỉ in, không sửa tệp). Xuất kho lên mạng: `node build/xuat-kho.mjs --out <thư mục>`. Thêm từ dễ nhầm hay cụm mới: sửa các tệp `*.vi.txt` trong `build/` rồi chạy lại bước cuối.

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
- 29/12/2026: soạn đủ cấp B1 (914 từ), thêm collocation cho cấp A và B1, 73 nhóm dễ nhầm, phrasal verb, phiên âm còn thiếu; chia chủ đề "Từ thông dụng" thành 6 nhóm; đặt tiêu chí bắt buộc trong `check-data.mjs`. Khung `VocabSettings` ở `docs/thiet-ke/man-hinh/` còn ghi 15 chủ đề.
- 30/12/2026: so phiên âm với ba nguồn và sửa 817 từ, thêm giọng Mỹ; thêm 391 nhóm từ gần giống (evolution/revolution...); viết bộ xuất kho để đặt trên mạng.
- 30/12/2026: mỗi nghĩa một câu cho cấp A, B1; chủ đề Lập trình web; từ chức năng; bảng dạng biến đổi; 5 cụm hay dùng đứng đầu; dịch phrasal verb; soát họ từ; sửa phiên âm thiếu dấu dài; thêm bảng nhật ký ôn.
- 30/12/2026: đối chiếu phần tra dạng biến đổi với MorphyNet và SCOWL: sửa khóa hỏng do ghi chú trong ngoặc (tra lay, lain không ra lie); thêm 20 động từ, 8 số nhiều bất quy tắc và 19 dạng chỉ để tra; chặn khoảng 630 gợi ý sai của luật đuôi; thêm `doi-chieu-dang.mjs` và ca mẫu trong `check-data.mjs`.
- 30/12/2026: câu cho cụm hay dùng: sửa lỗi một câu bị đánh dấu sai làm cả cụm mất câu; khớp dạng bất quy tắc (had, came) khi tìm câu; soạn 333 câu mới cho các cụm hay gặp nhất. 5 cụm đầu của mỗi từ có câu: 3.317 trên 10.565 (trước là 2.766); cấp A, B1 còn 5.085 cụm chưa có câu.
