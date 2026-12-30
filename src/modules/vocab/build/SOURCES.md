# Nguồn của kho từ và giấy phép

Kho từ trong `../data/` được dựng từ các nguồn dưới đây bằng `build.mjs`. Tải lại nguồn bằng `fetch-sources.sh`.

| Nguồn | Dùng để | Giấy phép |
|---|---|---|
| [CEFR-J Vocabulary Profile 1.5](https://github.com/openlanguageprofiles/olp-en-cefrj) (A1–B2) | Danh sách từ, cấp độ, từ loại | Dùng miễn phí, phải ghi nguồn. Bản quyền: Tono Laboratory, TUFS |
| Octanove Vocabulary Profile C1/C2 (cùng kho trên) | Danh sách từ cấp C | CC BY-SA 4.0 |
| [EVDictionaryGUI](https://github.com/meokisama/EVDictionaryGUI), tệp `EVDatabase.db` | Nghĩa tiếng Việt, phiên âm, một số ví dụ | **Chưa rõ.** Kho mã ghi UNLICENSE, nhưng dữ liệu có vẻ là từ điển FVDP (Hồ Ngọc Đức): trang FVDP ghi GPL và "chỉ dùng cá nhân, phi thương mại" |
| [WordNet 3.1](https://wordnet.princeton.edu/) (gói npm `wordnet-db`) | Câu ví dụ tiếng Anh, từ cùng gốc | Giấy phép Princeton WordNet (dùng tự do, giữ thông báo bản quyền) |
| [MorphyNet](https://github.com/kbatsuren/MorphyNet) | Từ phái sinh; dạng biến đổi (chỉ để đối chiếu) | CC BY-SA 3.0 |
| [SCOWL](https://github.com/en-wl/wordlist) (Kevin Atkinson) | Dạng bất quy tắc, chỉ để đối chiếu trong `doi-chieu-dang.mjs` | giấy phép kiểu MIT, giữ thông báo bản quyền |
| [CMUdict](https://github.com/words/cmu-pronouncing-dictionary) (gói npm `cmu-pronouncing-dictionary`) | Phiên âm giọng Mỹ cho từ mà từ điển Anh - Việt ghi sai hoặc thiếu | Gói npm: ISC; dữ liệu CMUdict dùng tự do, giữ thông báo bản quyền |
| [Britfone](https://github.com/JoseLlarena/Britfone) | Đối chiếu phiên âm giọng Anh | MIT |
| [ipa-dict](https://github.com/open-dict-data/ipa-dict) | Đối chiếu phiên âm giọng Anh, lấy giọng Mỹ | MIT |
| [wordfreq](https://github.com/rspeer/wordfreq) | Chỉ đối chiếu cấp độ với tần suất, không chép vào kho | mã Apache 2.0, dữ liệu CC BY-SA 4.0 |
| [FrequencyWords](https://github.com/hermitdave/FrequencyWords) `en_50k` | Xếp từ hay gặp lên trước | CC BY-SA 4.0 |
| [nmt-en-vi](https://github.com/stefan-it/nmt-en-vi) (IWSLT'15, bài nói TED) | **Chỉ đếm** để xếp nghĩa hay dùng lên trước; không chép câu nào vào kho | README không ghi; nội dung TED thường là CC BY-NC-ND |

Phần liên kết (`../data/links/`, dựng bằng `build-links.mjs`) dùng lại từ điển Anh - Việt, WordNet, CMUdict, FrequencyWords. Phụ đề TED vẫn chỉ để đếm: cụm từ điển nào không ai dùng thì bỏ.

Tệp soạn tay (của dự án): `confusables.vi.txt` (từ dễ nhầm), `phrasal.vi.txt` (phrasal verb), `collocations.vi.txt` (collocation), `grammar.vi.txt` (mẫu câu, bất quy tắc, lỗi hay mắc), `core-b.vi.txt`, `core-b1.vi.txt` (từ cấp B soạn lại), `collocations-a.vi.txt`, `collocations-b1.vi.txt`, `ipa-extra.json` (phiên âm), `da-xet.json` (từ đã xét), `extra.vi.txt` (từ thêm ngoài danh sách nguồn), `homographs.json` (phiên âm theo từ loại), `core.vi.txt` (nghĩa và ví dụ), `notes.vi.json` (lưu ý), `families.json` (họ từ), `topics.seed.json` (chủ đề).

Không dùng Oxford, Cambridge, Longman: nội dung có bản quyền, chép vào kho rồi đưa lên mạng là vi phạm điều khoản của họ.

## Việc phải làm trước khi phát hành công khai

Bản xuất của `xuat-kho.mjs` đã tự bỏ phần `EVDatabase.db` (từ mang dấu `d`, nghĩa và cụm lấy từ từ điển đó) và kèm tệp giấy phép.

Dùng riêng thì không sao. Nếu đưa app cho người khác hoặc lên cửa hàng ứng dụng:

1. Thay hoặc xin phép phần nghĩa tiếng Việt lấy từ `EVDatabase.db`.
2. Thêm màn "Nguồn dữ liệu" trong app, ghi CEFR-J, WordNet, MorphyNet, FrequencyWords, CMUdict.
3. Chia sẻ lại kho từ theo CC BY-SA (do Octanove, MorphyNet, FrequencyWords yêu cầu).
