// Mới có danh sách những gì ghi nhanh vào Ghi chú. Nhãn, mốc, hộp ý tưởng làm ở chặng 5.
import { useSua } from '../../core/capture/GhiNhanh.tsx'
import { useMuc } from '../../core/data/muc.ts'

export default function Trang() {
  const ds = useMuc().filter((m) => m.loai === 'note').reverse(), { mo, khung } = useSua()
  return (
    <div class="trang"><h1>Ghi chú</h1>
      {ds.map((m) => <button key={m.id} type="button" class="dong" onClick={() => mo(m.id)}>{m.ten}</button>)}
      {!ds.length && <p>Chưa có ghi chú</p>}
      {khung}
    </div>
  )
}
