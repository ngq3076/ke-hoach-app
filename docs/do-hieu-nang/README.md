# Đo hiệu năng
Script đo cho `docs/TOI-UU.md`, không phải mã app.

1. Kho từ: `node src/modules/vocab/build/xuat-kho.mjs --out /tmp/kho`, `node docs/do-hieu-nang/may-chu.mjs /tmp/kho`, rồi `python3 docs/do-hieu-nang/do-kho-tu.py` (cần Playwright và Chrome).
2. Thư viện: `npm i esbuild react react-dom preact @supabase/supabase-js @supabase/auth-js @supabase/postgrest-js @capacitor/core idb dayjs ts-fsrs react-router` ở một thư mục trống, chép `do-thu-vien.mjs` vào rồi chạy.
