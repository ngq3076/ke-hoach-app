import type { CauHinh } from './firebase.ts'

// Địa chỉ dự án Supabase. Hai giá trị này được phép công khai: quyền đọc ghi do máy chủ kiểm theo từng người dùng.
// Tuyệt đối không để khóa `service_role` hay `secret` ở đây. Trống thì app chạy một mình trên máy, không hiện phần tài khoản.
export const MAY_CHU = { url: 'https://syhbozocljigbzspvaou.supabase.co', khoa: 'sb_publishable_4vOJzuOd_7Am7EJYgRv8tw_k1SvbACj' }
// Firebase, chỗ mới. Hai giá trị này cũng được phép công khai: quyền do `firestore.rules` kiểm. Điền vào là app chuyển hẳn sang Firebase.
export const FIREBASE: CauHinh = { khoa: 'AIzaSyBy0e9m10sQpa7DGOd64gBYqQm1B25yB1I', duAn: 'qlcn-69407' }
