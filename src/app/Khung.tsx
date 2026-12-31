import type { ComponentType } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { NutGhi } from '../core/capture/GhiNhanh.tsx'
import type { TrangProps } from '../core/tien-ich.ts'
import { ChanLoi, TrangLoi } from './ChanLoi.tsx'
import type { Muc } from './danh-sach.ts'
import { chuan, khop } from './duong-dan.ts'

const duongHienTai = () => chuan(location.hash)

const TrangCua = ({ muc, ...props }: TrangProps & { muc: Muc }) => {
  const [Trang, dat] = useState<ComponentType<TrangProps> | null>(null)
  const [hong, datHong] = useState(false)
  const tai = () => {
    let con = true
    datHong(false)
    muc.tai().then((m) => con && dat(() => m.default), (loi) => {
      console.error(`Không tải được "${muc.id}":`, loi)
      if (con) datHong(true)
    })
    return () => { con = false }
  }
  useEffect(tai, [])
  if (hong) return <TrangLoi ten={muc.name} thuLai={tai} />
  return Trang ? <ChanLoi ten={muc.name}><Trang {...props} /></ChanLoi> : <div class="trang" aria-busy="true"><h1>{muc.name}</h1></div>
}

export const Khung = ({ muc }: { muc: Muc[] }) => {
  const [duong, datDuong] = useState(duongHienTai)
  const chinh = useRef<HTMLElement>(null)
  useEffect(() => {
    const nghe = () => datDuong(duongHienTai())
    addEventListener('hashchange', nghe)
    return () => removeEventListener('hashchange', nghe)
  }, [])

  const menu = muc.filter((m) => m.nav === 'main')
  const tienIch = muc.filter((m) => m.nav === 'tools')
  let dangMo: Muc | undefined, thamSo = {}
  for (const m of muc) for (const r of m.routes) {
    const t = dangMo ? null : khop(r, duong)
    if (t) (dangMo = m), (thamSo = t)
  }
  const manChinh = menu.some((m) => m.routes[0] === duong)
  // Đang ở một tiện ích phụ thì mục Tiện ích sáng lên.
  const sang = dangMo?.nav === 'tools' ? 'tools' : dangMo?.id

  useEffect(() => {
    document.title = dangMo ? `${dangMo.name} · Kế hoạch` : 'Kế hoạch'
    chinh.current?.scrollTo?.(0, 0)
  }, [duong])

  return (
    <div class="khung">
      <main ref={chinh} class={manChinh ? 'co-ghi' : undefined}>
        {dangMo
          ? <TrangCua key={dangMo.id} muc={dangMo} thamSo={thamSo} tienIch={tienIch.map((m) => ({ id: m.id, ten: m.name, duong: `#${m.routes[0]}`, homNay: !!m.provides?.today }))} />
          : <div class="trang"><h1>Không có trang này</h1><p><a href="#/">Về trang đầu</a></p></div>}
      </main>
      {manChinh && <NutGhi />}
      <nav aria-label="Mục chính">
        {menu.map((m) => (
          <a key={m.id} href={`#${m.routes[0]}`} aria-current={m.id === sang ? 'page' : undefined}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d={m.icon} /></svg>
            <span>{m.name}</span>
          </a>
        ))}
      </nav>
    </div>
  )
}
