# auth: đăng nhập và quyền lần đầu

## Luật
- Đăng nhập qua Supabase Auth. Bằng Google.
- Trên Android dùng đăng nhập Google của hệ thống (Credential Manager) rồi đổi mã lấy phiên Supabase. Không mở trang đăng nhập Google trong khung web của app: Google chặn cách đó.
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
