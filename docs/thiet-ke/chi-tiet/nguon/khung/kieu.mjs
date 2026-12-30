// Bộ kiểu duy nhất của bản vẽ. Trong tệp .html viết [[ten]]; lúc dựng được thay bằng giá trị ở đây.
// Quy tắc dùng: docs/thiet-ke/QUY-CHUAN.md. Đổi ở đây là đổi mọi màn.
const svg = (d, w = 20) => `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0">${d}</svg>`
const nut = 'min-height: 48px; padding: 0 16px; border: 0; border-radius: 10px; font: inherit; font-weight: 600; cursor: pointer'
export const KIEU = {
  // Trang
  trang: 'flex: 1; min-height: 0; overflow-y: auto; padding: 24px 20px 104px; display: flex; flex-direction: column; gap: 32px',
  'trang-con': 'flex: 1; min-height: 0; overflow-y: auto; padding: 8px 20px 32px; display: flex; flex-direction: column; gap: 24px',
  dau: 'display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 44px',
  day: 'padding: 12px 20px 20px; background: #ffffff; border-top: 1px solid #e9e9ec; display: flex; flex-direction: column; gap: 8px',
  h1: 'margin: 0; font-size: 24px; line-height: 1.2; font-weight: 600; letter-spacing: -0.02em; text-wrap: balance',
  h2: 'margin: 0; font-size: 15px; font-weight: 600',
  muc: 'display: flex; flex-direction: column',
  // Chữ
  ten: 'display: block; font-weight: 600',
  phu: 'display: block; font-size: 13px; color: #62646c',
  trong: 'margin: 0; padding: 12px 0; color: #62646c',
  loi: 'color: #b42318; font-size: 13px; font-weight: 600',
  // Nút
  'nut-chinh': `${nut}; background: #1d4ed8; color: #ffffff`,
  'nut-phu': `${nut}; background: #f3f3f5; color: #18181b`,
  'nut-xoa': `${nut}; background: transparent; color: #b42318`,
  'nut-chu': `${nut}; padding: 0; background: transparent; color: #1d4ed8`,
  'nut-icon': 'width: 44px; height: 44px; flex-shrink: 0; padding: 0; border: 0; border-radius: 10px; background: transparent; color: #18181b; display: flex; align-items: center; justify-content: center; cursor: pointer',
  // Ô nhập
  nhan: 'display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #62646c',
  o: 'height: 48px; min-width: 0; flex-shrink: 0; box-sizing: border-box; border: 1px solid #d3d4d9; border-radius: 10px; padding: 0 12px; background: #ffffff; color: #18181b; font: inherit; font-size: 16px',
  doi: 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px',
  tick: 'width: 20px; height: 20px; flex-shrink: 0; margin: 0; accent-color: #1d4ed8',
  // Chọn một trong vài
  nhom: 'display: flex; gap: 2px; padding: 2px; border-radius: 10px; background: #f3f3f5',
  chon: 'flex: 1; min-height: 44px; padding: 0 8px; border: 0; border-radius: 8px; font: inherit; font-size: 15px; font-weight: 600; white-space: nowrap; cursor: pointer',
  // Dãy nhãn: danh sách người dùng tự thêm, dài thì cuộn ngang, nút thêm luôn thấy
  day_nhan: 'display: flex; align-items: center; gap: 4px; min-height: 48px',
  cuon: 'flex: 1; min-width: 0; display: flex; gap: 4px; padding: 2px; overflow-x: auto; scrollbar-width: none',
  the: 'min-height: 44px; flex-shrink: 0; padding: 0 12px; border: 0; border-radius: 10px; font: inherit; font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 8px; cursor: pointer',
  // Một bước: dòng gọn, bấm vào giờ thì mở ô sửa ngay dưới
  buoc: 'border-bottom: 1px solid #e9e9ec; display: flex; flex-direction: column',
  'o-tran': 'flex: 1; min-width: 0; height: 44px; padding: 0; border: 0; background: transparent; color: #18181b; font: inherit; font-size: 16px',
  'nut-gio': 'min-height: 44px; padding: 0 0 0 8px; border: 0; background: transparent; color: #1d4ed8; font: inherit; font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; cursor: pointer',
  // Danh sách: dòng phẳng, ngăn bằng một nét mảnh, không bọc thẻ
  hang: 'display: flex; align-items: center; gap: 12px; width: 100%; min-height: 60px; box-sizing: border-box; padding: 10px 0; border: 0; border-bottom: 1px solid #e9e9ec; background: transparent; color: #18181b; font: inherit; text-align: left',
  gian: 'flex: 1; min-width: 0',
  cham: 'width: 8px; height: 8px; flex-shrink: 0; border-radius: 4px',
  // Biểu tượng
  'i-trai': svg('<path d="M15 5l-7 7 7 7"/>'), 'i-phai': svg('<path d="M9 5l7 7-7 7"/>'), 'i-vao': svg('<path d="M9 6l6 6-6 6" stroke="#9a9ca5"/>', 18),
  'i-dong': svg('<path d="M6 6l12 12M18 6L6 18"/>'), 'i-tim': svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'), 'i-cong': svg('<path d="M12 5v14M5 12h14"/>'),
}
// [[@nhan danh-sach khoa tên]]: một dãy nhãn kèm nút thêm tại chỗ. Mọi chỗ chọn nhãn, mẫu đều dùng khối này.
const nhan = (list, key, ten) => `<div style="[[day_nhan]]"><sc-if value="{{ adding.${key} }}" hint-placeholder-val="{{ false }}"><input type="text" autofocus autocomplete="off" maxlength="24" aria-label="Tên ${ten} mới" placeholder="Tên ${ten}" value="{{ addText }}" onChange="{{ setAdd }}" onKeyDown="{{ addKey }}" style="[[o]]; flex: 1; height: 44px"><button type="button" onClick="{{ addSave }}" style="[[nut-chu]]; min-height: 44px; padding: 0 8px">Thêm</button><button type="button" onClick="{{ addCancel }}" aria-label="Bỏ" style="[[nut-icon]]; color: #62646c">[[i-dong]]</button></sc-if><sc-if value="{{ notAdding.${key} }}" hint-placeholder-val="{{ true }}"><div role="group" aria-label="${ten[0].toUpperCase() + ten.slice(1)}" style="[[cuon]]"><sc-for list="{{ ${list} }}" as="c" hint-placeholder-count="3"><button type="button" aria-pressed="{{ c.on }}" onClick="{{ c.pick }}" style="[[the]]; background: {{ c.bg }}; color: {{ c.fg }}"><sc-if value="{{ c.dot }}" hint-placeholder-val="{{ false }}"><span aria-hidden="true" style="[[cham]]; background: {{ c.dot }}"></span></sc-if>{{ c.label }}</button></sc-for></div><button type="button" onClick="{{ addOpen.${key} }}" aria-label="Thêm ${ten}" style="[[nut-icon]]; margin-right: -12px; color: #62646c">[[i-cong]]</button></sc-if></div>`
export const thay = (html) => html.replace(/\[\[@nhan (\S+) (\S+) ([^\]]+)\]\]/g, (_, list, key, ten) => nhan(list, key, ten)).replace(/\[\[([a-z0-9_-]+)\]\]/g, (_, ten) => { if (!KIEU[ten]) throw new Error(`Không có kiểu [[${ten}]] trong kieu.mjs`); return KIEU[ten] })
