# Kho từ điển Anh - Việt
> **Đừng sửa ở đây.** Từ 30/12/2026 bản chính là repo công khai https://github.com/ngq3076/dictionary (sửa từ, dựng, phát hành đều ở đó). Thư mục này là bản lưu lúc tách, giữ lại vì script đo còn đọc `data/` và để tham khảo 2.206 từ chưa soạn; phần đó có nghĩa chưa rõ giấy phép nên chỉ để ở repo riêng tư.

Phần nội dung, tách khỏi mã app. Sửa từ ở đây, dựng lại, đưa bản mới lên mạng; app tự tải gói đã đổi, không phải cài lại.

## Sửa một từ
1. Mở đúng tệp soạn tay trong `build/` (bảng dưới), sửa dòng của từ đó.
2. Dựng: `node build/build.mjs --src <nguồn>` rồi `node build/build-links.mjs --src <nguồn>`.
3. Kiểm: `node build/check-data.mjs`. Thêm một dòng "Lịch sử".
4. Commit `[kho-tu] ...`. Đưa lên mạng: mục "Phát hành".

| Muốn sửa | Tệp trong `build/` |
|---|---|
| Nghĩa, câu chính | `core.vi.txt` (A), `core-b1.vi.txt` (B1), `core-b.vi.txt` (B2), `extra.vi.txt` (từ thêm) |
| Câu cho từng nghĩa | `cau-a1.vi.txt`, `cau-a2.vi.txt`, `cau-b1.vi.txt` |
| Cụm từ và câu của cụm | `collocations*.vi.txt`, `cau-cum.vi.txt` |
| Phrasal verb | `phrasal.vi.txt`, `phrasal-them.vi.txt` |
| Từ dễ nhầm | `confusables.vi.txt` |
| Họ từ | `families.json`, `ho-tu.vi.txt` |
| Phiên âm | `ipa-tay.json` (thắng mọi nguồn), `homographs.json` |
| Ngữ pháp, dạng bất quy tắc | `grammar.vi.txt`, `bien-doi.vi.txt` |
| Lập trình web, từ chức năng | `lap-trinh.vi.txt`, `chuc-nang.vi.txt` |

Nguồn từ điển không nằm trong repo: `bash build/fetch-sources.sh <thư mục>`.

## Phát hành
`node build/xuat-kho.mjs --out <thư mục>` chỉ xuất từ tự soạn và nguồn mở. Nơi đặt đã duyệt 30/12: repo công khai `ngq3076/dictionary`, thư mục `kho/`. Nhánh `kho-tu` của repo này là bản xuất cũ, không dùng nữa.

Đổi định dạng (thêm, bỏ, đổi nghĩa một trường) là việc phải xin duyệt, vì app đang đọc nó.

## Định dạng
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

## Kiểm thử
Kho từ: `node build/check-data.mjs` (cấu trúc, trùng từ, dung lượng, ca mẫu `hard`/`hardly`). Dựng lại: `bash build/fetch-sources.sh <thư mục mới>` rồi `node build/build.mjs --src <thư mục đó>`, rồi `node build/build-links.mjs --src <thư mục đó>`. Đối chiếu phiên âm lại từ đầu: `bash build/fetch-doi-chieu.sh <thư mục 2>`, `build.mjs --tho`, `python3 build/doi-chieu.py --src <thư mục 2>`, rồi dựng lại như trên. Đối chiếu phần tra dạng biến đổi: `node build/doi-chieu-dang.mjs --src <thư mục nguồn>` (chỉ in, không sửa tệp). Xuất kho lên mạng: `node build/xuat-kho.mjs --out <thư mục>`. Thêm từ dễ nhầm hay cụm mới: sửa các tệp `*.vi.txt` trong `build/` rồi chạy lại bước cuối.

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
- 30/12/2026: chuyển từ `src/modules/vocab/` sang đây, thành phần riêng `kho-tu`.
- 30/12/2026: chép sang repo `dictionary`, bản chính nằm ở đó; đổi một câu ví dụ có tên trường.
