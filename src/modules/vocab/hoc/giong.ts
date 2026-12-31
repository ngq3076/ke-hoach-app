// Đọc từ bằng giọng có sẵn trên máy. Vỏ Android điền `ngoai.doc`; trên web dùng giọng của trình duyệt.
import { ngoai } from './ngoai.ts'

const web = () => typeof window !== 'undefined' && 'speechSynthesis' in window
export const coGiong = () => !!ngoai.doc || web()
/** Trả false khi máy không đọc được tiếng Anh. */
export async function nghe(w: string): Promise<boolean> {
  try {
    if (ngoai.doc) { await ngoai.doc(w); return true }
    const giong = speechSynthesis.getVoices()
    if (giong.length && !giong.some((g) => g.lang.startsWith('en'))) return false
    const v = new SpeechSynthesisUtterance(w)
    v.lang = 'en-GB'; speechSynthesis.cancel(); speechSynthesis.speak(v)
    return true
  } catch { return false }
}
/** So chữ gõ vào với từ: không kể hoa thường, dấu cách thừa, dấu gạch nối. */
export const goDung = (go: string, w: string) => { const g = (s: string) => s.toLowerCase().replace(/[-\s]+/g, ' ').replace(/’/g, "'").trim(); return g(go) === g(w) }
