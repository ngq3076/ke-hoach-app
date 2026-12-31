// Nhãn, thùng rác, xuất và nhập dữ liệu.
import { useState } from 'preact/hooks'
import { TEN_LOAI } from '../../core/capture/chu.ts'
import { Bao } from '../../core/capture/Tam.tsx'
import { bang, cacBang } from '../../core/data/bang.ts'
import { MAU_NHAN, nhan, themNhan } from '../../core/data/lich-hoc.ts'
import { khoiPhuc, type Muc, tatCaMuc, useMuc } from '../../core/data/muc.ts'
import { chuNgay, ngayCua } from '../../core/data/ngay.ts'
import { layTuXuat, ngoai, nhap, xuat } from '../../core/data/sao-luu.ts'
import { TrangCon } from '../../core/ui/TrangCon.tsx'

const TEN_MAU = ['Xanh dương', 'Cam', 'Xanh lá', 'Tím', 'Hồng', 'Xanh ngọc']
export const Nhan = () => {
  const ds = nhan.dung(), [mo, datMo] = useState(''), [moi, datMoi] = useState(''), [bao, datBao] = useState<{ chu: string; lui: () => void } | null>(null)
  const them = () => { if (moi.trim()) themNhan(moi); datMoi('') }
  return (
    <TrangCon ten="Nhãn" cha="#/tools">
      <div class="muc">
        {ds.map((n) => <div key={n.id} class="c-nhan"><div class="doi"><button type="button" class="u-icon" aria-label={`Đổi màu ${n.ten}`} aria-expanded={mo === n.id} onClick={() => datMo(mo === n.id ? '' : n.id)}><span class="c-mau" style={{ background: MAU_NHAN[n.mau] }} /></button>
          <input class="o-tran" type="text" autocomplete="off" maxLength={24} aria-label={`Tên nhãn ${n.ten}`} value={n.ten} onChange={(e) => { const t = e.currentTarget.value.trim(); if (t) nhan.sua(n.id, { ten: t }); else e.currentTarget.value = n.ten }} />
          <button type="button" class="nut-xoa" aria-label={`Xóa nhãn ${n.ten}`} onClick={() => datBao({ chu: `Đã xóa nhãn ${n.ten}`, lui: nhan.xoa(n.id) })}>Xóa</button></div>
          {mo === n.id && <div class="c-bang" role="group" aria-label="Màu">{MAU_NHAN.map((m, i) => <button key={m} type="button" class="u-icon" aria-label={TEN_MAU[i]} aria-pressed={n.mau === i} onClick={() => { nhan.sua(n.id, { mau: i }); datMo('') }}><span class="c-mau" style={{ background: m }} /></button>)}</div>}</div>)}
        <input class="o-tran" type="text" autocomplete="off" maxLength={24} aria-label="Nhãn mới" placeholder="Thêm nhãn, nhấn Enter…" value={moi} onInput={(e) => datMoi(e.currentTarget.value)} onKeyDown={(e) => { if (e.key === 'Enter') them() }} onBlur={them} />
      </div>
      {bao && <Bao chu={bao.chu} hoanTac={bao.lui} het={() => datBao(null)} />}
    </TrangCon>
  )
}

const TEN_BANG: Record<string, string> = { data_labels: 'Nhãn', data_terms: 'Học kỳ', data_courses: 'Môn', plan_templates: 'Mẫu', notes_ideas: 'Ý tưởng' }
export const ThungRac = () => {
  useMuc()
  const [, ve] = useState(0)
  const muc = tatCaMuc().filter((m) => m.deleted_at)
  // Bước và buổi đi cùng mốc, môn thì gộp vào một dòng: khôi phục là về cả lượt.
  const cungLuot = (m: Muc, x: Muc) => x !== m && x.deleted_at === m.deleted_at
  const dau = (m: Muc) => muc.find((x) => x.tiet && x.mon === m.mon && x.deleted_at === m.deleted_at) === m
  const chinh = muc.filter((m) => !muc.some((x) => cungLuot(m, x) && x.id === m.moc) && (!m.tiet || dau(m)))
  // Bảng của tiện ích chưa mở lần nào trong phiên này thì mở ở đây.
  const bangKhac = Object.keys(TEN_BANG).filter((k) => cacBang.has(k) || localStorage.getItem(k)).map((k) => bang<{ ten: string }>(k))
  const ds = [...chinh.map((m) => ({ id: m.id, ten: m.ten, loai: m.tiet ? 'Buổi của môn' : TEN_LOAI[m.loai], luc: m.deleted_at!, lai: () => khoiPhuc(m.id) })),
    ...bangKhac.flatMap((b) => b.tatCa().filter((d) => d.deleted_at).map((d) => ({ id: d.id, ten: d.ten, loai: TEN_BANG[b.khoa], luc: d.deleted_at!, lai: () => b.khoiPhuc(d.id) })))].sort((a, b) => b.luc.localeCompare(a.luc))
  return (
    <TrangCon ten="Thùng rác" cha="#/tools">
      <div class="muc">{ds.map((d) => <div key={d.id} class="dong doi"><span class="gian">{d.ten}<span class="phu">{`${d.loai}, xóa ${chuNgay(ngayCua(Date.parse(d.luc)))}`}</span></span><button type="button" class="nut-chu" aria-label={`Khôi phục ${d.ten}`} onClick={() => { d.lai(); ve((x) => x + 1) }}>Khôi phục</button></div>)}
        {!ds.length && <p class="trong">Trống</p>}</div>
    </TrangCon>
  )
}

export const DuLieu = () => {
  const [loi, datLoi] = useState('')
  const tu = layTuXuat()
  const lam = async (viec: () => Promise<unknown>) => { datLoi(''); try { await viec() } catch (e) { datLoi((e as Error).message || 'Không làm được') } }
  return (
    <TrangCon ten="Sao lưu" cha="#/tools">
      {tu.loi ? <p class="loi">Tự lưu hằng tuần bị lỗi</p> : tu.luc !== null && <p class="phu">{`Tự lưu ${chuNgay(ngayCua(tu.luc))}`}</p>}
      <button type="button" class="nut" onClick={() => lam(() => ngoai.luuTep(`ke-hoach-${ngayCua(Date.now())}.json`, JSON.stringify(xuat())))}>Xuất dữ liệu</button>
      <label class="nut-phu c-tep">Nhập từ tệp<input type="file" accept="application/json,.json" onChange={(e) => { const t = e.currentTarget.files?.[0]; if (t) lam(async () => { nhap(await t.text()); location.hash = '#/'; location.reload() }) }} /></label>
      {loi && <p role="alert" class="loi">{loi}</p>}
    </TrangCon>
  )
}
