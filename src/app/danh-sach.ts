import type { TaiTrang } from '../core/tien-ich.ts'

export type KhaiBao = { id: string; name: string; status: string; nav: string; routes: string[]; icon?: string; provides?: { today?: boolean } }
export type Muc = KhaiBao & { tai: TaiTrang }

/** Ghép dòng đăng ký với module.json. Tiện ích thiếu khai báo hoặc đang tắt thì bỏ qua, không làm hỏng phần còn lại. */
export const ghep = (dangKy: Record<string, TaiTrang>, khaiBao: KhaiBao[]): Muc[] =>
  Object.entries(dangKy).flatMap(([id, tai]) => {
    const k = khaiBao.find((x) => x.id === id)
    return k && k.status !== 'off' && k.routes.length ? [{ ...k, tai }] : []
  })
