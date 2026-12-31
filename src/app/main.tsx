import '@fontsource/be-vietnam-pro/latin-400.css'
import '@fontsource/be-vietnam-pro/latin-600.css'
import '@fontsource/be-vietnam-pro/vietnamese-400.css'
import '@fontsource/be-vietnam-pro/vietnamese-600.css'
import '../core/ui/nen.css'
import './khung.css'
import { render } from 'preact'
import { trang } from '../modules/registry.ts'
import { batDongBo } from '../core/auth/tai-khoan.ts'
import { ghep, type KhaiBao } from './danh-sach.ts'
import { Khung } from './Khung.tsx'

const khaiBao = Object.values(import.meta.glob<KhaiBao>('../modules/*/module.json', { eager: true, import: 'default' }))
render(<Khung muc={ghep(trang, khaiBao)} />, document.getElementById('app')!)
batDongBo()
