import { useState } from 'preact/hooks'
import { Loa } from './bieu-tuong.tsx'
import { coGiong, nghe } from './giong.ts'
import { ngoai } from './ngoai.ts'

export const NutNghe = ({ w }: { w: string }) => {
  const [hong, dat] = useState(false)
  if (!coGiong()) return null
  if (hong) return <span class="v-mo" role="alert">Chưa có giọng tiếng Anh{ngoai.caiGiong && <button type="button" class="v-chu" onClick={() => { dat(false); ngoai.caiGiong!() }}>Cài giọng</button>}</span>
  return <button type="button" class="v-icon v-nhan" aria-label="Nghe" onClick={async () => dat(!(await nghe(w)))}><Loa /></button>
}
