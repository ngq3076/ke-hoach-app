# Bàn giao: app kế hoạch cá nhân
Đúng tới: XXXX, 31/12/2026. Repo công khai `ngq3076/ke-hoach-app`, nhánh `main`. Kho từ: `ngq3076/dictionary`, đúng tới f96c4ff.
App trị lười, trì hoãn và ghi chú lộn xộn, trên web và Android. Người dùng xài trước, sau chia cho người giống mình.

## Đang ở đâu
- Đã có mã 3 trên 5 chặng: học từ; thông báo có nút, widget, đố từ; ghi nhanh và Hôm nay. Tất cả nằm trong bản cài.
- Người dùng chốt 31/12: nhắc đã nổ trên điện thoại thật, **không chờ dùng thử nữa, làm liền các chặng cho xong**, lỗi thì báo rồi sửa đúng phần đó.
- Tải: https://github.com/ngq3076/ke-hoach-app/releases/tag/ban-thu-nhac. Vỏ Android: `ban-thu/nhac-hen/`.
- Lịch, Kế hoạch còn trang trống. Ghi chú mới là danh sách. Không có mã đang dở.

## Việc tiếp theo
1. Chặng 4, nhắc hẹn: nút Xong, Hoãn không mở app (làm theo `TuVung.java`); việc khó có bước đầu 10 phút, nút Bắt đầu, hoãn 2 lần thì hỏi kẹt gì; nhắc tối gộp việc ngày mai; nhắc bù khi máy tắt. Đọc `src/core/reminders/README.md`.
2. Chặng 5: lịch, học kỳ và môn, mốc đủ bước, ghi chú, tìm kiếm, rồi đăng nhập và đồng bộ.
3. Người dùng báo lỗi thì ưu tiên trước, chỉ mở phần bị lỗi theo `docs/BANG.md`.

## Đang kẹt
- Không ghi được GitHub Secrets từ phiên Claude trên web (bị chặn quyền, 31/12). Chưa cần cho bản thử. App thật thì người dùng phải tự thêm khóa.

## Chờ người dùng
- Máy chủ Vercel? Đề xuất: chỉ dùng ở chặng 5, để đẩy mục thêm trên web. Lý do: `docs/TOI-UU.md` mục 4.
- Chép skill `quan-ly-qlcn` vào `.claude/skills/`? Đề xuất: có, để Claude Code cũng dùng được.
- Bốn chỗ giao diện ở `docs/ROADMAP.md` mục Later; web hiện "điện thoại đã nhận"; mẫu ghi chú sau buổi dạy vào đợt nào. Hỏi khi tới chặng 4 và 5.

## Bẫy
- Khóa ký bản thử nằm ở bộ nhớ tạm GitHub (`khoa-ban-thu-v1`), `.github/workflows/giu-khoa.yml` giữ cho khỏi bị dọn. Mất khóa thì đừng tạo khóa mới: người dùng phải gỡ app, mất từ đã học.
- Đẩy mã chạm `ban-thu/`, `src/core/`, `src/modules/{vocab,today,notes}/` là GitHub tự dựng và **đăng đè bản công khai**. Chỉ sửa chữ thì thêm `[skip ci]` vào commit.
- Chạy kiểm xong, thấy đạt rồi mới đẩy. Đã có lần gộp một lệnh và đẩy cả bản trượt.
- Nhắc của lịch, việc, mốc rơi đúng lúc máy tắt nguồn thì mất luôn. Từ vựng đã nhắc bù. Để chặng 4.
- Nút trên thông báo của plugin chung luôn bật app lên. Muốn không mở app thì làm như `TuVung.java`.
- Lịch ôn tính ở hai nơi: `on/lich-on.ts` và `HangTu.java`. Đổi một bên phải đổi bên kia.
- Phiên trên web không có bộ công cụ Android và không tải được ảnh từ GitHub Actions: đẩy lên nhánh khác `main`, chạy tay "Bản thử nhắc hẹn" (điền `widget` để thử nhanh), đọc nhật ký.
- Người dùng tự kéo và lưu bảng giao diện: xem phiên bản mới nhất trước khi ghi đè.
- `noi-dung/kho-tu/` là bản lưu: đừng sửa, đừng xóa. Repo công khai: không đưa khóa, lịch thật, chuyện riêng lên.

## Chưa kiểm chứng
- Trên điện thoại thật: nút Nhớ, Quên, widget, cài đè từ 0.1.6 giữ được từ đã học, nhắc của mục ghi nhanh.
- Ghi nhanh mới thử 40 câu tự soạn, chưa có 20 câu thật của người dùng.
- Đồng bộ, nhắc cho mục thêm trên web: mới là đặc tả.
- Bộ CNTT và 200 từ thường do AI soạn, chưa có người soát.
- Lịch `giu-khoa.yml` chưa tới lượt chạy lần đầu.

## Chạy và kiểm
- `npm install`, `npm run kiem`, `npm run build`: đạt 31/12.
- Trong `ban-thu/nhac-hen` (Node 24): `npm install`, `npm test`, `npx tsc -p .`, `python3 thu/thu-giao-dien.py` (cần Chrome, playwright): đạt 31/12.
- Máy ảo: GitHub Actions, "Bản thử nhắc hẹn". Android 13 và 16: nút thông báo, widget đạt 31/12, trừ lỗi máy tắt nguồn đã biết.

## Tra thêm
- Lộ trình, để dành: `docs/ROADMAP.md`, `docs/KE-HOACH-DOT-1.md`. Đã chọn: `docs/DECISIONS.md`. Không làm: `docs/TONG-KET.md`. Luật: `CLAUDE.md`, `docs/KHUNG-QUAN-LY.md`.
- Bảng bấm thử (riêng tư): giao diện https://claude.ai/artifact/PqcEo7o9A1sKE4ePd8Ypgj, khung app https://claude.ai/artifact/UC7ek7CqLsBKhzTgfHvfLH.
