# Bàn giao: app kế hoạch cá nhân
Đúng tới: 99c205c, 02/01/2027. Repo công khai `ngq3076/ke-hoach-app`, nhánh `main`. Kho từ: `ngq3076/dictionary`, đúng tới f96c4ff.
App trị lười, trì hoãn và ghi chú lộn xộn, trên web và Android. Người dùng xài trước, sau chia cho người giống mình.

## Đang ở đâu
- Đã có mã cả 5 chặng, gồm phần nghe và 120 từ mẫu. Chặng 5: lịch, học kỳ, mốc, ghi chú, tìm kiếm, thùng rác, sao lưu; đăng nhập email và đồng bộ viết xong nối Supabase từ 31/12, chuyển sang Firebase 02/01 (dự án thật đạt).
- Người dùng chốt 31/12: nhắc đã nổ trên điện thoại thật, **không chờ dùng thử nữa, làm liền các chặng cho xong**, lỗi thì báo rồi sửa đúng phần đó.
- Tải: https://github.com/ngq3076/ke-hoach-app/releases/tag/ban-thu-nhac. Vỏ Android: `ban-thu/nhac-hen/`.
- Địa chỉ máy chủ: `src/core/auth/may-chu.ts`. Bản web: `.github/workflows/web.yml`. Không có mã đang dở.
- 01/01: Lịch có bảng tuần và tháng, chọn lịch học hay cá nhân, lịch học nhập tay (`lop`), sự kiện không cần giờ. Thời khóa biểu thật đã giao người dùng bằng tệp riêng để nhập ở Sao lưu, không nằm trong repo.

## Việc tiếp theo
1. Bản web lên mạng, rồi thử điện thoại thật cùng web.
2. Nhắc cho mục thêm trên web khi điện thoại không mở app.
3. Người dùng báo lỗi thì ưu tiên trước, chỉ mở phần bị lỗi theo `docs/BANG.md`.

## Đang kẹt
- Không ghi được GitHub Secrets từ phiên Claude trên web (bị chặn quyền, 31/12). Chưa cần cho bản thử. App thật thì người dùng phải tự thêm khóa.

## Chờ người dùng
- Bật GitHub Pages: Settings, Pages, Source chọn GitHub Actions (Claude trên web không có quyền bật). Tạo lại tài khoản trong app bằng email cũ trên từng máy (máy chủ nay là Firebase). Xong hết thì xóa dự án Supabase và đường lùi trong `core/auth`.
- Máy chủ Vercel? Đề xuất: chỉ dùng ở chặng 5, để đẩy mục thêm trên web. Lý do: `docs/TOI-UU.md` mục 4.
- Chép skill `quan-ly-qlcn` vào `.claude/skills/`? Đề xuất: có, để Claude Code cũng dùng được.
- Bốn chỗ giao diện ở `docs/ROADMAP.md` mục Later; web hiện "điện thoại đã nhận"; mẫu ghi chú sau buổi dạy vào đợt nào. Hỏi khi làm tới.

## Bẫy
- Khóa ký bản thử nằm ở bộ nhớ tạm GitHub (`khoa-ban-thu-v1`), `.github/workflows/giu-khoa.yml` giữ cho khỏi bị dọn. Mất khóa thì đừng tạo khóa mới: người dùng phải gỡ app, mất từ đã học.
- Đẩy mã chạm `ban-thu/`, `src/core/`, `src/modules/` là GitHub tự dựng và **đăng đè bản công khai**. Chỉ sửa chữ thì thêm `[skip ci]` vào commit.
- Chạy kiểm xong, thấy đạt rồi mới đẩy. Đã có lần gộp một lệnh và đẩy cả bản trượt.
- Nút trên thông báo của plugin chung luôn bật app lên. Nhắc của app dùng `TuVung.java`, `NhacViec.java`; plugin chung chỉ còn ở màn Đo nhắc.
- Nhắc việc đi hai nơi: `nhac-muc.ts` ra gói, `HangViec.java` chạy gói. Đổi trường nào thì đổi cả hai.
- Lịch ôn tính ở hai nơi: `on/lich-on.ts` và `HangTu.java`. Đổi một bên phải đổi bên kia.
- Phiên trên web không có bộ công cụ Android và không tải được ảnh từ GitHub Actions: đẩy lên nhánh khác `main`, chạy tay "Bản thử nhắc hẹn" (điền `widget` hoặc `viec` để thử nhanh), đọc nhật ký.
- Người dùng tự kéo và lưu bảng giao diện: xem phiên bản mới nhất trước khi ghi đè.
- `noi-dung/kho-tu/` là bản lưu: đừng sửa, đừng xóa. Repo công khai: không đưa khóa, lịch thật, chuyện riêng lên.

## Chưa kiểm chứng
- Trên điện thoại thật: nút trên mọi thông báo, đồng hồ 10 phút, nhắc tối, widget, cài đè từ 0.1.6 giữ được từ đã học, nhắc của mục ghi nhanh.
- Ghi nhanh mới thử 40 câu tự soạn, chưa có 20 câu thật của người dùng.
- Đồng bộ mới thử giữa hai trình duyệt, chưa thử trên điện thoại thật. Chưa có quên mật khẩu. Nhắc cho mục thêm trên web: mới là đặc tả.
- Mọi màn của chặng 5, lịch mới và nhập tệp thời khóa biểu, tệp xuất, tự lưu, giọng đọc: chưa ai bấm trên điện thoại thật.
- Bộ CNTT và 200 từ thường do AI soạn, chưa có người soát.
- Lịch `giu-khoa.yml` chưa tới lượt chạy lần đầu.

## Chạy và kiểm
- `npm install`, `npm run kiem`, `npm run build`: đạt 01/01.
- Trong `ban-thu/nhac-hen` (Node 24): `npm install`, `npm test`, `npx tsc -p .`, `python3 thu/thu-giao-dien.py` (cần Chrome, playwright): đạt 01/01.
- Máy ảo: GitHub Actions, "Bản thử nhắc hẹn". Android 13 và 16: đạt 31/12, kể cả nhắc bù sau khi tắt nguồn.

## Tra thêm
- Lộ trình, để dành: `docs/ROADMAP.md`, `docs/KE-HOACH-DOT-1.md`. Đã chọn: `docs/DECISIONS.md`. Không làm: `docs/TONG-KET.md`. Luật: `CLAUDE.md`, `docs/KHUNG-QUAN-LY.md`.
- Bảng bấm thử (riêng tư): giao diện https://claude.ai/artifact/PqcEo7o9A1sKE4ePd8Ypgj, khung app https://claude.ai/artifact/UC7ek7CqLsBKhzTgfHvfLH.
