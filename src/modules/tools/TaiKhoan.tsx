import { useState } from 'preact/hooks'
import { conCho, dangNhap, dangXuat, dongBoNgay, taoTaiKhoan, useTaiKhoan } from '../../core/auth/tai-khoan.ts'
import { chuNgay, gioCua, ngayCua } from '../../core/data/ngay.ts'
import { TrangCon } from '../../core/ui/TrangCon.tsx'

export const TaiKhoan = () => {
  const { email, dang, luc, loi } = useTaiKhoan(), [e, datE] = useState(''), [mk, datMk] = useState(''), [bao, datBao] = useState(''), [ban, datBan] = useState(false), [hoi, datHoi] = useState(0)
  const lam = async (viec: () => Promise<string | void>) => { datBao(''); datBan(true); try { datBao((await viec()) || '') } catch (x) { datBao((x as Error).message) } finally { datBan(false) } }
  if (email) return (
    <TrangCon ten="Tài khoản" cha="#/tools">
      <div><p>{email}</p><p class={loi ? 'loi' : 'phu'} role="status">{dang ? 'Đang đồng bộ' : loi || (luc ? `Đồng bộ lúc ${gioCua(luc)}, ${chuNgay(ngayCua(luc))}` : 'Chưa đồng bộ')}</p></div>
      <button type="button" class="nut-phu" disabled={dang} onClick={() => dongBoNgay()}>Đồng bộ ngay</button>
      {hoi > 0 ? <><p class="loi" role="alert">{`Còn ${hoi} thay đổi chưa đồng bộ`}</p><button type="button" class="nut-xoa" onClick={() => { datHoi(0); dangXuat() }}>Vẫn đăng xuất</button></>
        : <button type="button" class="nut-xoa" onClick={() => { const n = conCho(); if (n) datHoi(n); else dangXuat() }}>Đăng xuất</button>}
    </TrangCon>
  )
  return (
    <TrangCon ten="Tài khoản" cha="#/tools">
      <form class="u-con c-form" onSubmit={(ev) => { ev.preventDefault(); lam(() => dangNhap(e.trim(), mk)) }}>
        <label class="o">Email<input type="email" autocomplete="username" required value={e} onInput={(x) => datE(x.currentTarget.value)} /></label>
        <label class="o">Mật khẩu<input type="password" autocomplete="current-password" minLength={8} required value={mk} onInput={(x) => datMk(x.currentTarget.value)} /></label>
        {(bao || loi) && <p role="alert" class="loi">{bao || loi}</p>}
        <button type="submit" class="nut" disabled={ban}>Đăng nhập</button>
        <button type="button" class="nut-chu" disabled={ban} onClick={(x) => { if (x.currentTarget.form!.reportValidity()) lam(async () => ((await taoTaiKhoan(e.trim(), mk)) ? '' : 'Mở email để xác nhận, rồi đăng nhập')) }}>Tạo tài khoản</button>
      </form>
    </TrangCon>
  )
}
