# auth: đăng nhập và quyền lần đầu

## Luật
- Đăng nhập qua Firebase Auth, bằng email và mật khẩu. Google thêm sau, dữ liệu vẫn giữ.
- Chưa đăng nhập vẫn dùng đủ app trên máy. Hết phiên hay đăng xuất thì dữ liệu ở lại máy; còn thay đổi chờ thì hỏi trước.
- Máy đang giữ dữ liệu của tài khoản khác: chỉ dọn khi mọi thứ của họ đã lên máy chủ.
- Địa chỉ và khóa công khai ở `may-chu.ts`; trống thì ẩn phần tài khoản. Mã: `tai-khoan.ts`, màn ở Tiện ích.
- (Khi làm Google) Trên Android dùng đăng nhập Google của hệ thống (Credential Manager) rồi đổi mã lấy phiên Firebase. Không mở trang đăng nhập Google trong khung web của app: Google chặn cách đó.
- Lần đầu trên Android: xin quyền thông báo, báo thức chính xác, bỏ giới hạn pin; rồi gửi nhắc thử sau 1 phút.
- Chọn "Để sau" vẫn vào được app; app báo rõ khi máy đang chặn nhắc.

### Firebase
- Lý do: Supabase gói miễn phí tự ngưng sau một tuần ít dùng. `FIREBASE` ở `may-chu.ts` để trống thì app quay lại Supabase (đường lùi, bỏ khi mọi máy đã chuyển xong).
- Mỗi mục là một tài liệu ở `nguoi/<uid>/dong`, số `rev` cuối ở `nguoi/<uid>`. Ghi cả gói một lần, có điều kiện; máy khác chen vào thì đọc lại rồi ghi lại. Luật gộp của hàm `day` nằm ở `firebase.ts`, quyền ở `firestore.rules`.
- Máy đang dùng Supabase đăng nhập Firebase lần đầu: giữ nguyên dữ liệu trên máy, đẩy lại hết. Email khác email cũ trên máy thì dừng.
- Dự án `qlcn-69407`, gói Spark. Đổi `firestore.rules` thì phải tự dán lại vào Firebase, Firestore, Rules.
- Thử với máy giả lập: `firebase emulators:start --project demo-kehoach` (auth 9099, firestore 8085, nạp `firestore.rules`), rồi `GIA_LAP=1 npx vitest run src/modules/vocab/firebase.test.ts`. Dự án thật: `FB_THAT=1`, tự xóa tài khoản thử, chậm nên chạy từng bài bằng `-t`.

## Màn hình
`Onboarding.dc.html` (đăng nhập, rồi cấp quyền).

## Kiểm thử
Từ chối từng quyền; máy không có tài khoản Google; đăng nhập lại trên máy khác; mất mạng khi đăng nhập.

## Lịch sử
- 25/12/2026: tạo từ thiết kế đã duyệt.
- 29/12/2026: chốt đăng nhập Google, vẽ màn đăng nhập.
- 30/12/2026: chốt cách đăng nhập Google trên Android.
- 31/12/2026: có mã đăng nhập email và tự đồng bộ; thử với máy chủ giả, chưa thử với Supabase thật.
- 31/12/2026: nối máy chủ thật. Hai trình duyệt cùng tài khoản thấy việc của nhau, tài khoản khác không thấy gì. Chưa có "quên mật khẩu".
- 01/01/2027: viết bản thử Firebase trên nhánh riêng, thử với máy giả lập đạt.
- 02/01/2027: chuyển sang Firebase thật. Bài thử và luật đạt trên dự án thật, trình duyệt Chromium đạt; chưa thử trên điện thoại thật.
- 02/01/2027: người dùng báo bản 0.1.16 trên điện thoại thật đồng bộ tốt, từ vựng còn đủ.
