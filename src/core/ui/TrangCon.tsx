// Trang con: nút quay lại, tên trang, nội dung.
import type { ComponentChildren } from 'preact'
import { Hinh } from './Hinh.tsx'

/** Lùi một bước; mở thẳng từ thông báo hay dấu trang thì về trang cha. */
export const luiVe = (cha: string) => { if (history.length > 1 && !history.state?.tam) history.back(); else location.hash = cha }
export const TrangCon = ({ ten, cha, phai, children }: { ten: string; cha: string; phai?: ComponentChildren; children: ComponentChildren }) => (
  <div class="trang u-con">
    <header><button type="button" class="u-icon" aria-label="Quay lại" onClick={() => luiVe(cha)}><Hinh ten="trai" /></button><h1>{ten}</h1>{phai}</header>
    {children}
  </div>
)
