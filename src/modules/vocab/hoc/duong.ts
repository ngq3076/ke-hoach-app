import type { Bo } from '../kho/kieu.ts'

export const TEN: Record<Bo, string> = { en: 'Tiếng Anh', it: 'Chuyên ngành CNTT' }
export const TU_MOI: Record<Bo, string> = { en: 'New Vocab', it: 'New IT Vocab' }
export const MUC: Record<Bo, [string, string][]> = { en: [['A', 'Cơ bản'], ['B', 'Vừa'], ['C', 'Khó']], it: [['1', 'Cơ bản'], ['2', 'Trong nghề'], ['3', 'Chuyên sâu']] }
const ma = encodeURIComponent
export const duong = {
  chinh: (bo: Bo) => (bo === 'it' ? '#/vocab/it' : '#/vocab'),
  tu: (bo: Bo, w: string) => `#/vocab/word/${bo}/${ma(w)}`,
  chuDe: (bo: Bo, id: string) => `#/vocab/topic/${bo}/${ma(id)}`,
  hoc: (bo: Bo) => `#/vocab/study/${bo}`,
  hocChuDe: (bo: Bo, id: string, muc: string) => `#/vocab/study/${bo}/${ma(id)}/${muc}`,
  doTu: (bo: Bo) => `#/vocab/quiz/${bo}`,
  nghe: (bo: Bo) => `#/vocab/listen/${bo}`,
  caiDat: '#/vocab/settings',
}
