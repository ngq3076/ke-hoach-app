// Đường dẫn nằm sau dấu #, nên chạy được cả trên web tĩnh lẫn trong app Android mà không cần máy chủ.
export type ThamSo = Record<string, string>

export const chuan = (duong: string) => '/' + duong.replace(/^#/, '').split('?')[0].split('/').filter(Boolean).join('/')

/** '/vocab/word/:word' khớp '/vocab/word/run' thì trả { word: 'run' }; không khớp thì trả null. */
export const khop = (mau: string, duong: string): ThamSo | null => {
  const a = chuan(mau).split('/'), b = chuan(duong).split('/')
  if (a.length !== b.length) return null
  const ra: ThamSo = {}
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(':')) {
      try { ra[a[i].slice(1)] = decodeURIComponent(b[i]) } catch { return null }
    } else if (a[i] !== b[i]) return null
  }
  return ra
}
