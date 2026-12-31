// Ngày dạng '2026-12-31', giờ dạng '07:05', theo giờ của máy.
const hai = (n: number) => String(n).padStart(2, '0')
export const ngayCua = (d: Date | number) => { const x = new Date(d); return `${x.getFullYear()}-${hai(x.getMonth() + 1)}-${hai(x.getDate())}` }
export const gioCua = (d: Date | number) => { const x = new Date(d); return `${hai(x.getHours())}:${hai(x.getMinutes())}` }
export const lucCua = (ngay: string, gio = '00:00') => { const [y, m, d] = ngay.split('-').map(Number), [h, p] = gio.split(':').map(Number); return new Date(y, m - 1, d, h, p).getTime() }
export const congNgay = (ngay: string, so: number) => { const [y, m, d] = ngay.split('-').map(Number); return ngayCua(new Date(y, m - 1, d + so)) }
/** 1 là Thứ Hai, 7 là Chủ Nhật. */
export const thuCua = (ngay: string) => new Date(lucCua(ngay, '12:00')).getDay() || 7
export const cachNgay = (tu: string, den: string) => Math.round((lucCua(den, '12:00') - lucCua(tu, '12:00')) / 86_400_000)
/** Ghép ngày, tháng, năm; ngày không có thật (31/2) thì null. */
export const ghepNgay = (y: number, m: number, d: number) => { const x = new Date(y, m - 1, d); return x.getMonth() === m - 1 && x.getDate() === d ? ngayCua(x) : null }
const THU = ['', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật']
export const chuNgay = (ngay: string) => { const [y, m, d] = ngay.split('-').map(Number); return `${THU[thuCua(ngay)]}, ${d}/${m}/${y}` }
