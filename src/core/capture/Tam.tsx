// Tấm trượt từ dưới lên và dòng báo ngắn. Nút quay lại của điện thoại đóng tấm, không rời trang.
import type { ComponentChildren } from 'preact'
import { useEffect, useRef } from 'preact/hooks'

export const Tam = ({ ten, dong, children }: { ten: string; dong: () => void; children: ComponentChildren }) => {
  const khung = useRef<HTMLElement>(null), dongNay = useRef(dong)
  dongNay.current = dong
  useEffect(() => {
    const truoc = document.activeElement as HTMLElement | null, lui = () => dongNay.current()
    const phim = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return lui()
      if (e.key !== 'Tab') return
      const o = [...khung.current!.querySelectorAll<HTMLElement>('button:not(:disabled), input, select, textarea, a')], dau = o[0], cuoi = o[o.length - 1]
      if (e.shiftKey && document.activeElement === dau) { e.preventDefault(); cuoi.focus() } else if (!e.shiftKey && document.activeElement === cuoi) { e.preventDefault(); dau.focus() }
    }
    history.pushState({ tam: true }, '')
    addEventListener('popstate', lui)
    addEventListener('keydown', phim)
    khung.current?.querySelector<HTMLElement>('textarea, input')?.focus()
    return () => {
      removeEventListener('popstate', lui)
      removeEventListener('keydown', phim)
      if (history.state?.tam) history.back()
      truoc?.focus?.()
    }
  }, [])
  return (
    <div class="g-nen">
      <button type="button" class="g-ngoai" aria-label="Đóng" onClick={dong} />
      <section class="g-tam" role="dialog" aria-modal="true" aria-label={ten} ref={khung}>{children}</section>
    </div>
  )
}

export const Bao = ({ chu, hoanTac, het }: { chu: string; hoanTac?: () => void; het: () => void }) => {
  useEffect(() => { const h = setTimeout(het, 6000); return () => clearTimeout(h) }, [chu])
  return <div class="g-bao" role="status"><span>{chu}</span>{hoanTac && <button type="button" onClick={() => { hoanTac(); het() }}>Hoàn tác</button>}</div>
}
