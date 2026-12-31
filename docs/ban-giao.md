# Bàn giao: app kế hoạch cá nhân
Đúng tới: 7ce4d8f, 31/12/2026 16:00. Repo công khai `ngq3076/ke-hoach-app`, nhánh `main`. Kho từ: `ngq3076/dictionary`, đúng tới f96c4ff.
App trị lười, trì hoãn và ghi chú lộn xộn, trên web và Android. Người dùng xài trước, sau chia cho người giống mình.

## Đang ở đâu
- Chặng 1 trên 5, học từ: **đã có mã và bản cài 0.1.6**. Xong khi người dùng dùng 7 ngày trên điện thoại thật, tắt mở không mất từ, đếm được số lần bấm vào thông báo.
- Tải: https://github.com/ngq3076/ke-hoach-app/releases/tag/ban-thu-nhac. Mã: `src/modules/vocab/` (phần học), `ban-thu/nhac-hen/` (vỏ Android và màn Đo nhắc).
- Đạt trên máy ảo Android 13 và 16. Hôm nay, Lịch, Kế hoạch, Ghi chú vẫn là trang trống.
- Không có mã đang dở.

## Việc tiếp theo
1. Chờ người dùng: cài, thử một nhắc 1 phút ở màn Đo nhắc, rồi dùng 7 ngày và dán "Chép kết quả" vào chat. Nhắc không nổ thì xử lý trước mọi việc khác: hỏi tên máy, mở `ban-thu/nhac-hen/README.md`.
2. Có kết quả thì đọc dòng "Nhắc từ", tính trên khoảng 21 lần: bấm từ 14 thì sang chặng 2; dưới 7 thì bàn lại cách nhắc, chưa làm widget; ở giữa thì chỉnh giờ, nội dung và thử thêm một tuần.
3. Làm được trong lúc chờ, hỏi trước khi viết mã: giọng đọc trên Android và 120 từ mẫu để mở lần đầu không cần mạng. Luật ở `src/modules/vocab/MODULE.md`. Xong khi bấm loa nghe được trên điện thoại, và mở app lúc mất mạng vẫn có từ.

## Đang kẹt
- Không ghi được GitHub Secrets từ phiên Claude trên web (bị chặn quyền, 31/12). Chưa cần cho bản thử. App thật thì người dùng phải tự thêm khóa.

## Chờ người dùng
- Máy chủ Vercel? Đề xuất: chỉ dùng ở chặng 5, để đẩy mục thêm trên web. Lý do: `docs/TOI-UU.md` mục 4.
- Chép skill `quan-ly-qlcn` vào `.claude/skills/`? Đề xuất: có, để Claude Code cũng dùng được.
- Bốn chỗ giao diện ở `docs/ROADMAP.md` mục Later; web hiện "điện thoại đã nhận"; mẫu ghi chú sau buổi dạy vào đợt nào. Chưa gấp, hỏi khi tới chặng 4 và 5.

## Bẫy
- Khóa ký bản thử nằm ở bộ nhớ tạm GitHub (`khoa-ban-thu-v1`), `.github/workflows/giu-khoa.yml` giữ cho khỏi bị dọn. Mất khóa thì đừng tạo khóa mới: người dùng phải gỡ app, mất từ đã học.
- Đẩy mã chạm `ban-thu/` hay `src/modules/vocab/` là GitHub tự dựng và **đăng đè bản công khai**. Chỉ sửa chữ thì thêm `[skip ci]` vào commit.
- Chạy kiểm xong, thấy đạt rồi mới đẩy. Đã có lần gộp một lệnh và đẩy cả bản trượt.
- Nhắc rơi đúng lúc máy tắt nguồn thì mất luôn, tuy đọc mã plugin tưởng có nổ bù. Để chặng 4.
- Nút trên thông báo với plugin hiện tại luôn bật app lên, muốn làm ngầm phải viết riêng cho Android. Vì vậy bản thử chưa có nút.
- Người dùng tự kéo và lưu bảng giao diện: xem phiên bản mới nhất trước khi ghi đè.
- `noi-dung/kho-tu/` là bản lưu: đừng sửa, đừng xóa. Repo công khai: không đưa khóa, lịch thật, chuyện riêng lên.

## Chưa kiểm chứng
- Mọi thứ trên điện thoại thật, kể cả thông báo nổi mà không kêu, và cài đè giữ được từ đã học.
- Widget, đồng bộ, nhắc cho mục thêm trên web: mới là đặc tả.
- Bộ CNTT và 200 từ thường do AI soạn, chưa có người soát.
- Lịch `giu-khoa.yml` chưa tới lượt chạy lần đầu.

## Chạy và kiểm
- `npm install`, `npm run kiem`: đạt 31/12.
- Trong `ban-thu/nhac-hen` (Node 24): `npm install`, `npm test`, `npx tsc -p .`, `python3 thu/thu-giao-dien.py` (cần Chrome): đạt 31/12.
- Máy ảo: GitHub Actions, lần 52931993184, đạt 31/12, trừ lỗi máy tắt nguồn đã biết.

## Tra thêm
- Lộ trình, để dành: `docs/ROADMAP.md`, `docs/KE-HOACH-DOT-1.md`. Đã chọn: `docs/DECISIONS.md`. Không làm: `docs/TONG-KET.md`. Luật: `CLAUDE.md`, `docs/KHUNG-QUAN-LY.md`.
- Bảng bấm thử (riêng tư): giao diện https://claude.ai/artifact/PqcEo7o9A1sKE4ePd8Ypgj, khung app https://claude.ai/artifact/UC7ek7CqLsBKhzTgfHvfLH.
