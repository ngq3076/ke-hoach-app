# auth: đăng nhập và quyền lần đầu

## Luật
- Đăng nhập qua Supabase Auth, bằng email và mật khẩu. Google thêm sau, dữ liệu vẫn giữ.
- Chưa đăng nhập vẫn dùng đủ app trên máy. Hết phiên hay đăng xuất thì dữ liệu ở lại máy; còn thay đổi chờ thì hỏi trước.
- Máy đang giữ dữ liệu của tài khoản khác: chỉ dọn khi mọi thứ của họ đã lên máy chủ.
- Địa chỉ và khóa công khai ở `may-chu.ts`; trống thì ẩn phần tài khoản. Mã: `tai-khoan.ts`, màn ở Tiện ích.
- (Khi làm Google) Trên Android dùng đăng nhập Google của hệ thống (Credential Manager) rồi đổi mã lấy phiên Supabase. Không mở trang đăng nhập Google trong khung web của app: Google chặn cách đó.
- Lần đầu trên Android: xin quyền thông báo, báo thức chính xác, bỏ giới hạn pin; rồi gửi nhắc thử sau 1 phút.
- Chọn "Để sau" vẫn vào được app; app báo rõ khi máy đang chặn nhắc.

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
