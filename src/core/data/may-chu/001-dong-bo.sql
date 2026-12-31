-- Mọi dữ liệu đồng bộ nằm ở một bảng: mỗi mục của app là một dòng, nội dung ở `noi_dung`.
-- Chạy cả tệp này một lần trong Supabase, SQL Editor. Chạy lại không hỏng gì.
create table if not exists public.dong (
  user_id uuid not null references auth.users on delete cascade,
  bang text not null check (length(bang) <= 40),
  id text not null check (length(id) <= 120),
  edited_at timestamptz not null,
  rev bigint not null,
  noi_dung jsonb not null,
  primary key (user_id, bang, id)
);
create index if not exists dong_rev on public.dong (user_id, rev);

alter table public.dong enable row level security;
drop policy if exists "chu xem dong cua minh" on public.dong;
create policy "chu xem dong cua minh" on public.dong for select to authenticated using ((select auth.uid()) = user_id);
-- Chỉ được đọc thẳng. Ghi phải qua hàm `day`, để máy chủ đánh số `rev`.
revoke all on public.dong from anon, authenticated;
grant select on public.dong to authenticated;

-- Nhận thay đổi. Bản sửa sau thắng; giờ máy chạy nhanh hơn máy chủ thì tính bằng giờ máy chủ.
-- Khóa theo người dùng, nên `rev` nhỏ luôn hiện ra trước `rev` lớn.
create or replace function public.day(ds jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  toi uuid := auth.uid();
  so bigint;
begin
  if toi is null then raise exception 'chua dang nhap' using errcode = '42501'; end if;
  if jsonb_typeof(ds) <> 'array' or jsonb_array_length(ds) > 500 then raise exception 'goi khong hop le' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended(toi::text, 0));
  select coalesce(max(rev), 0) into so from public.dong where user_id = toi;
  insert into public.dong as cu (user_id, bang, id, edited_at, rev, noi_dung)
  select toi, x.bang, x.id, least(x.edited_at, now()), so + row_number() over (), x.noi_dung
  from (select distinct on (d.bang, d.id) d.* from jsonb_to_recordset(ds) as d(bang text, id text, edited_at timestamptz, noi_dung jsonb) order by d.bang, d.id, d.edited_at desc) x
  on conflict (user_id, bang, id) do update
    set edited_at = excluded.edited_at, rev = excluded.rev, noi_dung = excluded.noi_dung
    where excluded.edited_at > cu.edited_at;
end $$;
revoke all on function public.day(jsonb) from public, anon;
grant execute on function public.day(jsonb) to authenticated;
