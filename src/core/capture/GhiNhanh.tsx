// Ghi nhanh: một ô, một hay nhiều việc. Luôn cho xem lại trước khi lưu; chỗ mơ hồ phải chọn, không đoán hộ.
import { useMemo, useState } from 'preact/hooks'
import { khoiPhuc, type NoiDung, sua, them, timMuc, xoa } from '../data/muc.ts'
import { chuLuc, chuNhac, gonLai, TEN_LOAI, thieu } from './chu.ts'
import { type Doc, docCau, tachCau } from './doc-cau.ts'
import { OSua } from './OSua.tsx'
import { Bao, Tam } from './Tam.tsx'
import './capture.css'

let nhap = '' // giữ câu đang gõ dở khi lỡ tay đóng

const O_TAM = ({ dong, daLuu }: { dong: () => void; daLuu: (chu: string) => void }) => {
  const [chu, datChu] = useState(nhap), [mo, datMo] = useState(''), [loi, datLoi] = useState('')
  // Phần sửa tay đi theo câu gốc: gõ thêm dòng khác không làm mất.
  const [sauSua, datSua] = useState<Record<string, Doc>>({})
  const ds = useMemo(() => tachCau(chu).map((c, i) => ({ khoa: `${i}:${c}`, doc: docCau(c, Date.now()) })), [chu])
  const cuoi = ds.map(({ khoa, doc }) => ({ khoa, doc: sauSua[khoa] ?? doc }))
  const go = (c: string) => { nhap = c; datChu(c); datLoi('') }
  const doi = (khoa: string, doc: Doc, d: Partial<NoiDung>, bo?: number) => {
    const daCo = (t: string) => (t === 'ngay' ? !!d.ngay : t === 'gio' ? !!d.gio : t === 'ten' ? !!d.ten?.trim() : false)
    datLoi('')
    datSua({ ...sauSua, [khoa]: { ...doc, ...d, moHo: d.loai === 'note' ? [] : doc.moHo.filter((m, i) => i !== bo && !daCo(m.truong)) } })
  }
  const gop = (i: number) => { const c = tachCau(chu); go([...c.slice(0, i - 1), `${c[i - 1]}, ${c[i]}`, ...c.slice(i + 1)].join('\n')) }
  const luu = () => {
    const hong = cuoi.find(({ doc }) => doc.moHo.length || thieu(doc))
    if (hong) {
      datLoi(`${hong.doc.ten || 'Dòng trống'}: ${hong.doc.moHo.length ? `chưa rõ ${hong.doc.moHo[0].chu}` : thieu(hong.doc).toLowerCase()}`)
      return datMo(hong.khoa)
    }
    them(cuoi.map(({ doc }) => gonLai(doc)))
    nhap = ''
    daLuu(cuoi.length > 1 ? `Đã lưu ${cuoi.length} mục` : 'Đã lưu')
  }
  return (
    <Tam ten="Ghi nhanh" dong={dong}>
      <textarea class="g-o" aria-label="Ghi nhanh" rows={2} placeholder="Mai 14h họp nhóm" value={chu} onInput={(e) => go(e.currentTarget.value)} />
      {cuoi.map(({ khoa, doc }, i) => (
        <div key={khoa} class="g-muc">
          <button type="button" class="g-dong" aria-expanded={mo === khoa} onClick={() => datMo(mo === khoa ? '' : khoa)}>
            <strong>{doc.ten || 'Chưa có tên'}</strong>
            {chuLuc(doc) && <span>{chuLuc(doc)}</span>}
            <span class="g-mo">{[TEN_LOAI[doc.loai], doc.gio && chuNhac(doc.nhac)].filter(Boolean).join(', ')}</span>
          </button>
          {doc.moHo.map((m, j) => m.truong !== 'ten' && (
            <div key={j} class="g-ho"><span>Chưa rõ: {m.chu}</span>
              <div>{m.chon.map((c) => <button key={c.nhan} type="button" onClick={() => doi(khoa, doc, c.dat, j)}>{c.nhan}</button>)}
                {m.truong !== 'lap' && <button type="button" onClick={() => (doi(khoa, doc, {}, j), datMo(khoa))}>{m.chon.length ? 'Khác' : 'Tự chọn'}</button>}</div></div>
          ))}
          {mo === khoa && <><OSua muc={doc} doi={(d) => doi(khoa, doc, d)} />{i > 0 && <button type="button" class="g-chu" onClick={() => gop(i)}>Gộp vào dòng trên</button>}</>}
        </div>
      ))}
      {loi && <p role="alert" class="g-loi">{loi}</p>}
      {cuoi.length > 0 && <button type="button" class="nut g-luu" onClick={luu}>{cuoi.length > 1 ? `Lưu ${cuoi.length} mục` : 'Lưu'}</button>}
    </Tam>
  )
}

/** Nút tròn ở các màn chính. */
export const NutGhi = () => {
  const [mo, dat] = useState(false), [bao, datBao] = useState('')
  return (
    <>
      <button type="button" class="g-nut" aria-label="Ghi nhanh" onClick={() => { datBao(''); dat(true) }}><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg></button>
      {mo && <O_TAM dong={() => dat(false)} daLuu={(c) => { dat(false); datBao(c) }} />}
      {bao && <Bao chu={bao} het={() => datBao('')} />}
    </>
  )
}

const SuaMuc = ({ id, dong, daXoa }: { id: string; dong: () => void; daXoa: () => void }) => {
  const [muc, dat] = useState<NoiDung>(() => timMuc(id)!), [loi, datLoi] = useState('')
  const luu = (xong = muc.xong) => {
    const t = thieu(muc)
    if (t) return datLoi(t)
    const cu = timMuc(id)!
    if (cu.loai === muc.loai) sua(id, { ...gonLai(muc), xong })
    else { them([{ ...gonLai(muc), xong }]); xoa(id) } // đổi loại là sang bảng khác
    dong()
  }
  return (
    <Tam ten="Sửa" dong={dong}>
      <OSua muc={muc} doi={(d) => { datLoi(''); dat({ ...muc, ...d }) }} />
      {loi && <p role="alert" class="g-loi">{loi}</p>}
      <button type="button" class="nut g-luu" onClick={() => luu()}>Lưu</button>
      <div class="g-cuoi">
        {(muc.loai === 'task' || muc.loai === 'milestone') && <button type="button" class="g-chu" onClick={() => luu(!muc.xong)}>{muc.xong ? 'Chưa xong' : 'Xong'}</button>}
        <button type="button" class="g-chu g-xoa" onClick={() => { xoa(id); daXoa() }}>Xóa</button>
      </div>
    </Tam>
  )
}
/** Mở tấm sửa một mục đã lưu. Trang gọi `mo(id)` và đặt `khung` vào chỗ nào cũng được. */
export function useSua(dau = '') {
  const [id, dat] = useState(dau), [vua, datVua] = useState<{ id: string; ten: string } | null>(null)
  const co = id && timMuc(id)
  return {
    mo: dat,
    khung: <>
      {co && !co.deleted_at && <SuaMuc key={id} id={id} dong={() => dat('')} daXoa={() => { datVua({ id, ten: co.ten }); dat('') }} />}
      {vua && <Bao chu={`Đã xóa ${vua.ten}`} hoanTac={() => khoiPhuc(vua.id)} het={() => datVua(null)} />}
    </>,
  }
}
