import { mon } from '../data/lich-hoc.ts'
/** Chưa có môn nào thì không hiện gì. */
export const ChonMon = ({ chon, doi }: { chon: string | null; doi: (id: string | null) => void }) => {
  const ds = mon.dung()
  return ds.length ? <label class="o">Môn<select value={chon ?? ''} onChange={(e) => doi(e.currentTarget.value || null)}><option value="">Không</option>{ds.map((m) => <option key={m.id} value={m.id}>{m.ten}</option>)}</select></label> : null
}
