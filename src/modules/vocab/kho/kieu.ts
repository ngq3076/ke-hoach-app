/** en: tiếng Anh thường. it: chuyên ngành CNTT. Hai bộ đứng riêng. */
export type Bo = 'en' | 'it'
export const CAC_BO: Bo[] = ['en', 'it']
type Cap = [string, string]
/** Một mục từ trong kho. Nghĩa từng trường: README repo ngq3076/dictionary, mục "Định dạng". */
export interface Tu {
  w: string
  lv: string | number
  t: string
  m: [string, string[]][]
  x: string[] | [string, string?][]
  ipa?: string
  us?: string
  i?: string
  y?: Cap[]
  p?: [string, string, string?][]
  k?: [string, string, string?][]
  kx?: Record<string, string>
  f?: [string, string, string?][]
  c?: Cap[] | [string, Cap[]][]
  ct?: string
  g?: string | [string, string][]
  v?: string[]
  s?: string
  u?: unknown
  o?: string[]
  n?: string
  e?: Cap[]
}
export interface ChuDe { id: string; ten: string; nhom: string }
export interface Kho { bo: Bo; tu: Tu[]; theoTen: Map<string, Tu>; chuDe: ChuDe[]; nhom: [string, string][] }

/** Mức của từ: A, B, C ở bộ thường; 1, 2, 3 ở bộ CNTT. */
export const mucCua = (bo: Bo, tu: Tu) => (bo === 'it' ? String(tu.lv) : String(tu.lv)[0])
export const nghiaDau = (tu: Tu) => tu.m[0][1].slice(0, 2).join(', ')
export const cauDau = (tu: Tu) => (typeof tu.x[0] === 'string' ? tu.x[0] : tu.x[0][0])
export const amCua = (tu: Tu) => (tu.us && tu.ipa ? `Anh /${tu.ipa}/, Mỹ /${tu.us}/` : tu.ipa ? `/${tu.ipa}/` : '')
/** Khóa chung cho một từ của một bộ: cùng một chữ ở hai bộ là hai từ khác nhau. */
export const khoa = (bo: Bo, w: string) => `${bo}:${w}`
export const tachKhoa = (k: string): { bo: Bo; w: string } => ({ bo: k.slice(0, 2) as Bo, w: k.slice(3) })
