# App kế hoạch cá nhân – báo cáo thiết kế

25 thg 12, 2026 · @Brian

## Tóm tắt: web và Android, làm 3 đợt, duyệt thiết kế rồi mới code

App gom lịch học, lịch dạy và dự án vào một chỗ, rồi chia sẵn việc chuẩn bị trước mỗi mốc. Đợt 1 là bản đủ dùng hằng ngày: lịch tuần, ghi chú, ghi nhanh, mốc có checklist và nhắc hẹn. Thiết kế gồm site map, 6 user flow và 14 màn hình vẽ thô.

Nên biết trước: [MyStudyLife](https://mystudylife.com/student-planner/) đã làm phần lớn việc học, kể cả quét ảnh thời khóa biểu ở gói trả phí. App riêng đáng làm khi bạn cần ghép học, dạy, dự án và tự thêm tiện ích.

Những điểm cần bạn chốt:

1. Đợt 1 gồm đúng những gì ở mục Phạm vi.
2. 5 mục chính: Hôm nay, Lịch, Kế hoạch, Ghi chú, Tiện ích.
3. Đợt 1, nhắc hẹn chỉ nổ trên điện thoại; web dùng để xem và sửa.
4. Công nghệ: React, TypeScript, Capacitor cho Android, Supabase để đồng bộ.
5. AI đọc ảnh và gợi ý lộ trình để đợt 2 và 3, có phí theo lượt dùng.
6. Trước khi code, bạn có dùng thử một app sẵn có trong 1 tuần không?

## Cách làm: thiết kế và duyệt trước, code sau

Dự án đi theo 6 giai đoạn design thinking mà [NN/g](https://www.nngroup.com/articles/design-thinking-study-guide/) mô tả. Báo cáo này là bản nháp cho 4 giai đoạn đầu.

| Giai đoạn | Làm gì cho app này | Ở đâu / khi nào |
| --- | --- | --- |
| Thấu hiểu (Empathize) | Nhật ký 1 tuần và 6 câu tự phỏng vấn | Mục người dùng, cần bạn làm |
| Xác định (Define) | Persona, empathy map, việc cần app giúp | Mục người dùng |
| Lên ý tưởng (Ideate) | Gom tính năng, chia theo đợt | Mục phạm vi |
| Dựng mẫu (Prototype) | Site map, user flow, khung sườn độ chi tiết thấp | Mục site map, user flow, khung sườn |
| Thử (Test) | Chạy vài kịch bản trên bản mẫu bấm được | Sau khi duyệt |
| Làm (Implement) | Code từng đợt | Sau khi thử |

Tài liệu để học, theo thứ tự nên đọc:

| Chủ đề | Tài liệu (NN/g) | Học được gì |
| --- | --- | --- |
| Tổng quan | [Design Thinking 101](https://www.nngroup.com/articles/design-thinking/) | Tư duy và các giai đoạn |
| Thấu hiểu | [Empathy Mapping](https://www.nngroup.com/articles/empathy-mapping/) | Bản đồ Nói, Nghĩ, Làm, Cảm |
| Ý tưởng | [Ideation](https://www.nngroup.com/articles/ux-ideation/) | Nghĩ nhiều phương án rồi mới chọn |
| MVP | [MVP: định nghĩa](https://nngroup.com/articles/mvp-definition) | Bản đơn giản nhất đủ để biết có đáng làm không |
| Luồng thao tác | [User journeys vs. user flows](https://nngroup.com/articles/user-journeys-vs-user-flows) | Hành trình dài khác luồng bấm trong app |
| Cấu trúc | [Information architecture vs. sitemaps](https://www.nngroup.com/articles/information-architecture-sitemaps/) | Site map chỉ là một phần của kiến trúc thông tin |
| Bản mẫu | [Lo-fi vs. hi-fi prototypes](https://www.nngroup.com/articles/ux-prototype-hi-lo-fidelity/) | Khi nào vẽ thô, khi nào vẽ kỹ |
| Thử nghiệm | [Usability Testing 101](https://www.nngroup.com/articles/usability-testing-101/) | Quan sát người dùng tự làm nhiệm vụ |

Sách đáng đọc thêm: *Don’t Make Me Think* (Steve Krug), *The Design of Everyday Things* (Don Norman), *Sprint* (Jake Knapp), *Refactoring UI* (Adam Wathan và Steve Schoger, rất hợp dân front-end).

## App tương tự: phần lớn đã có, khoảng trống là gom học, dạy và dự án riêng

Chụp thời khóa biểu thành lịch không còn là ý mới: MyStudyLife đã làm, nhưng ở gói trả phí.

| Giải pháp | Đã làm được | Chưa khớp với bạn | Nên học |
| --- | --- | --- | --- |
| [MyStudyLife](https://mystudylife.com/student-planner/) | Lịch tuần xoay vòng, quét ảnh thời khóa biểu, đếm ngược kỳ thi, việc ôn gắn với từng kỳ thi, nhắc; iPhone, Android, web | Quét ảnh [cần gói MSL+](https://mystudylife.com/new-year-student-planner-setup/) (6,99 USD/tháng hoặc 39,99 USD/năm ở Mỹ); trang giới thiệu không nhắc tính năng cho người đứng lớp | Quét, xem lại rồi mới lưu |
| [TickTick](https://ticktick.com/features) | Gõ ngày giờ bằng câu tự nhiên, nhiều kiểu xem lịch, nhiều lần nhắc, thói quen, Pomodoro | Trang tính năng không nói tới quét thời khóa biểu hay lộ trình học | Ghi nhanh một câu, nhiều mốc nhắc |
| [Gemini + Google Calendar](https://support.google.com/gemini/answer/15305236) | Tạo, tìm, sửa sự kiện bằng câu lệnh hoặc nội dung dán vào | Trợ lý hỏi đáp, không theo dõi việc chuẩn bị cho từng mốc | Đồng bộ sang Google Calendar thay vì làm lại |
| [roadmap.sh](https://roadmap.sh/ai) | Lộ trình cho lập trình viên, tạo lộ trình theo chủ đề bằng AI | Lộ trình theo chủ đề, không gắn với lịch tuần của bạn | Làm nguồn gợi ý cho lộ trình |

App riêng chỉ đáng làm nếu nó làm được 3 việc: gom lịch học, lịch dạy và dự án vào một chỗ; mốc nào cũng tự sinh việc chuẩn bị theo vai; bạn tự thêm được module.

Trước khi code, nên dùng thử MyStudyLife (MSL+ có 7 ngày dùng thử) hoặc TickTick một tuần. Ghi lại mỗi lần thấy vướng: đó là yêu cầu thật.

## Người dùng và vấn đề: một người, ba vai

Người dùng chính là bạn: sinh viên IUH, người đứng lớp Web FE và người làm dự án riêng. Những dòng ghi “giả định” cần bạn sửa.

| Persona (nháp) | Nội dung |
| --- | --- |
| Bối cảnh | Học ở IUH; đứng lớp Web FE, có buổi đứng chính, có buổi trợ giảng kiêm quiz; có dự án cá nhân |
| Thiết bị | Điện thoại Android, thêm bản web |
| Mục tiêu (giả định) | Không lỡ hạn, đến buổi thi hay buổi dạy đã chuẩn bị xong, còn giờ cho dự án |
| Khó khăn (giả định) | Lịch và hạn nằm rải rác, nhớ ra muộn, lịch đổi là kế hoạch vỡ |

Empathy map (toàn bộ là giả định):

| Nói | Nghĩ | Làm | Cảm |
| --- | --- | --- | --- |
| “Tuần này có gì ấy nhỉ?” | Còn kịp ôn không? | Lục lại ảnh chụp thời khóa biểu | Sợ sót việc |
| “Để thêm sau” | Nhập tay thì lười | Ghi chú rải ở nhiều nơi | Ngộp khi việc dồn |
| “Buổi tới mình đứng chính hay trợ giảng?” | Giá mà được nhắc sớm | Gom việc lại làm một lượt | Nhẹ đầu khi có danh sách |

Việc bạn cần app làm (Jobs to be done):

1. Khi có thời khóa biểu mới, đưa vào bằng một tấm ảnh, khỏi gõ lại từng môn.
2. Khi chợt nhớ ra việc gì, ghi trong vài giây, khỏi quên.
3. Khi có mốc quan trọng, việc chuẩn bị được chia sẵn và nhắc đúng lúc.
4. Khi muốn học một kỹ năng, có lộ trình theo tuần vừa với giờ trống.

**Vấn đề cần giải (giả thuyết):** lịch, hạn và việc chuẩn bị nằm ở nhiều nơi nên dễ sót và dễ dồn.

Để kiểm chứng, trả lời 6 câu bằng ví dụ thật:

1. Lần gần nhất bạn quên hoặc suýt quên một việc là gì?
2. Bạn đang xem thời khóa biểu ở đâu? Gửi 1 ảnh chụp màn hình.
3. Hạn nộp và lịch thi tới bạn qua kênh nào?
4. Kỳ thi gần nhất bạn ôn trước mấy ngày? Muốn là mấy ngày?
5. Bạn đã bỏ app lịch hay ghi chú nào, vì sao?
6. Khung giờ nào trong tuần bạn thật sự rảnh?

## Phạm vi: giai đoạn đầu chia 3 đợt

MVP là đợt 1: đủ để dùng hằng ngày và biết bạn có thật sự mở app không.

| Đợt | Có gì | Xong khi |
| --- | --- | --- |
| 1 (bắt buộc) | Đăng nhập và đồng bộ, lịch tuần, ghi chú và hộp ý tưởng, ghi nhanh một câu, việc và mốc có checklist mẫu, nhắc hẹn, màn Hôm nay | Nhắc nổ đúng giờ khi app đã đóng; sửa trên web thì điện thoại thấy |
| 2 (nên có) | Nhập thời khóa biểu từ ảnh, đọc ảnh thông báo, xếp giờ chuẩn bị vào chỗ trống, lỡ thì dời | Nạp một thời khóa biểu thật chỉ cần sửa vài ô; không xếp đè giờ học |
| 3 (nên có) | Lộ trình học theo tuần, tìm kỹ năng liên quan và gợi ý lộ trình bằng AI | Nhập mục tiêu ra lộ trình theo tuần, chỉnh được trước khi lưu |
| Để sau | Đồng bộ Google Calendar, tổng kết tuần, Pomodoro, widget, module quiz ôn thi | Khi 3 đợt trên đã dùng ổn |
| Chưa làm | Chia sẻ nhóm, tính điểm GPA, bản iOS |  |

Thước đo đề xuất sau 2 tuần dùng đợt 1: mở app từ 5 ngày mỗi tuần, không mốc nào bị quên, mọi nhắc đều nổ đúng giờ.

## Site map

*Diagram: 5 mục chính, nút + ghi nhanh có ở mọi màn hình (site map · 5 mục chính)*

App: web và Android\
Hôm nay · Lịch trong ngày · Sắp đến hạn · Chi tiết việc\
Lịch · Tuần và ngày · Thêm sự kiện · Nhập TKB từ ảnh · Xem lại rồi lưu\
Kế hoạch · Mốc và checklist · Việc cần làm · Xếp giờ chuẩn bị · Lộ trình học\
Ghi chú · Tìm và lọc · Soạn ghi chú · Hộp ý tưởng\
Tiện ích · Bật/tắt module · Nhãn · Mẫu checklist · Quyền thông báo · Tài khoản · Học tiếng Anh (Tiếng Anh, Chuyên ngành CNTT)\
Nút +: gõ một câu để ghi (đợt 2 thêm ảnh)\
Lần đầu mở: đăng nhập, cấp quyền, thử nhắc\
Đợt 1 · Đợt 2 · Đợt 3

Trên Android, 5 mục là thanh điều hướng dưới, nút + nổi phía trên; trên web là cột bên trái. Tiện ích mới sau này vào mục Tiện ích, không phải xáo lại 4 mục còn lại.

## User flow: 7 luồng, mỗi luồng 4 bước

*Diagram: 4 luồng dùng được từ đợt 1; ảnh và lộ trình đến sau (user flow · 6 luồng chính)*

1 · Lần đầu · Đăng nhập · Cấp 3 quyền cho nhắc hẹn · Gửi nhắc thử sau 1 phút · Vào Hôm nay hoặc thêm TKB\
2 · Nhập TKB · Chụp ảnh thời khóa biểu · App đọc, tô ô chưa chắc · Bạn sửa, chọn ngày học · Lưu vào lịch kèm nhắc\
3 · Ghi nhanh · Bấm nút + · Gõ một câu · Xem app hiểu gì, sửa nếu sai · Lưu\
4 · Mốc · Tạo mốc hạn, thi, dạy · Checklist theo mẫu có sẵn hoặc tự thêm · Chỉnh giờ từng bước tới phút · Xếp vào giờ trống · Nhắc từng bước\
5 · Lộ trình · Mục tiêu, giờ mỗi tuần · AI đề xuất lộ trình · Bạn sửa từng tuần · Xếp giờ học vào lịch\
6 · Nhắc hẹn · Thông báo nổ · Xong, hoãn hoặc dời · Bỏ lỡ: tối đó app hỏi lại · Đề xuất giờ trống khác\
7 · Học từ mới (thêm 30/12) · Mở từ thông báo hoặc thẻ · Chọn New Vocab hay New IT Vocab · Xem từ, bấm Đã biết hoặc Lưu · Từ đến hạn quay lại để ôn\
Đợt 1 · Đợt 2 · Đợt 3

Luồng nào app tự đọc hay tự đề xuất thì bạn luôn xem lại trước khi lưu. Đó là quy tắc chung cho mọi tiện ích thêm sau này.

## Khung sườn màn hình: 11 màn Android và 3 màn web

Các màn vẽ thô để duyệt bố cục và luồng, chưa phải giao diện cuối. Trên canvas, bấm Play để đi thử giữa các màn; dữ liệu trong màn chỉ là ví dụ.

[Khung sườn app kế hoạch cá nhân](https://claude.ai/artifact/BpzQUUFNn9ZeBpc44MXWpd?live=1)

| Màn | Gắn với | Đợt |
| --- | --- | --- |
| Hôm nay, Lịch tuần, Kế hoạch, Ghi chú, Tiện ích | 5 mục chính | 1 |
| Cấp quyền, Ghi nhanh, Mốc, Nhắc hẹn | Luồng 1, 3, 4, 6 | 1 |
| Kiểm tra TKB từ ảnh | Luồng 2 | 2 |
| Lộ trình học | Luồng 5 | 3 |
| Web: Hôm nay, Lịch tuần, Lộ trình | Cùng dữ liệu, menu bên trái | 1 và 3 |

Trong các màn đợt 1, chỗ ghi “giờ gợi ý” thuộc đợt 2, chỗ ghi lộ trình thuộc đợt 3.

## Kiến trúc: một lõi chung, mỗi tiện ích là một module

*Diagram: Web và Android dùng chung dữ liệu; AI chỉ đi qua máy chủ (kiến trúc · một lõi chung)*

Web · React, TypeScript\
Android · cùng mã, qua Capacitor nhắc đặt ngay trên máy\
Supabase · đăng nhập, dữ liệu, đồng bộ\
Hàm máy chủ · giữ khóa AI, giới hạn lượt gọi\
Dịch vụ AI · đọc ảnh TKB, gợi ý lộ trình\
Có từ đợt 1 · Thêm ở đợt 2

Muốn thêm tiện ích, chỉ cần làm màn hình và bảng dữ liệu riêng cho nó. Nếu cần thì thêm luật ghi nhanh và lời nhắc. Đăng nhập, đồng bộ, nhắc hẹn và tìm kiếm lấy từ lõi.

| Đối tượng | Gồm gì |
| --- | --- |
| Sự kiện | Tên, giờ, địa điểm, lặp theo tuần, nguồn (gõ tay hay ảnh) |
| Việc | Tên, hạn, xong hay chưa, mốc liên quan |
| Mốc | Ngày giờ, checklist theo mẫu tự thêm được, từng bước có giờ riêng |
| Lời nhắc | Giờ nổ, gắn với sự kiện, việc hoặc mốc, trạng thái |
| Ghi chú | Nội dung, thẻ, mốc liên quan |
| Lộ trình | Mục tiêu, giờ mỗi tuần, từng tuần và tài liệu |

Ràng buộc Android phải xử lý từ đợt 1:

- Trên Android 14, quyền báo thức chính xác [bị tắt mặc định](https://developer.android.com/about/versions/14/changes/schedule-exact-alarms) với phần lớn app mới cài (nhắm Android 13 trở lên).
- App phải kiểm tra quyền rồi xin người dùng bật, nếu không thì chấp nhận nhắc lệch giờ.
- App lịch có thể khai quyền `USE_EXACT_ALARM` cấp sẵn khi cài, nhưng Google Play giới hạn loại app được dùng.
- Từ Android 13, app còn phải [xin quyền thông báo](https://capacitorjs.com/docs/apis/local-notifications).

## Rủi ro và bước tiếp theo: kiểm tra nhu cầu rồi mới code

| Rủi ro | Cách xử lý |
| --- | --- |
| Android làm trễ hoặc chặn nhắc | Xin đủ quyền, gửi nhắc thử, báo rõ khi máy đang chặn |
| AI đọc sai ảnh thời khóa biểu | Luôn cho xem lại trước khi lưu, tô ô chưa chắc |
| Ôm nhiều tính năng rồi bỏ dở | Chốt đợt 1, dùng 2 tuần rồi mới làm tiếp |
| Lười nhập dữ liệu | Ghi nhanh một câu; đợt 2 thêm nhập bằng ảnh |
| Phí gọi AI | Chỉ gọi khi bạn bấm, đặt hạn mức theo tháng |
| Lộ dữ liệu cá nhân | Phân quyền theo tài khoản, khóa AI chỉ nằm trên máy chủ |

Thứ tự tiếp theo:

1. Bạn sửa persona, phạm vi, site map và màn hình, bằng cách sửa trực tiếp hoặc bình luận.
2. Bạn ghi nhật ký 1 tuần và trả lời 6 câu ở mục Người dùng.
3. Mình sửa theo góp ý, rồi vẽ bản chi tiết cho đợt 1.
4. Bạn tự làm 5 việc trên bản mẫu: ghi một hạn, xem lịch dạy, lập checklist, hoãn một nhắc, thêm ghi chú.
5. Duyệt xong mới code đợt 1.
