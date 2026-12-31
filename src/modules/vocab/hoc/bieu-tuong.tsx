const Hinh = ({ d, co = 20 }: { d: string; co?: number }) => (
  <svg aria-hidden="true" width={co} height={co} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d={d} /></svg>
)
export const Trai = () => <Hinh d="M15 5l-7 7 7 7" />
export const Vao = () => <Hinh d="M9 6l6 6-6 6" co={18} />
export const Cong = () => <Hinh d="M12 5v14M5 12h14" />
export const Tru = () => <Hinh d="M5 12h14" />
export const Dong = () => <Hinh d="M6 6l12 12M18 6L6 18" />
export const Chinh = () => <Hinh d="M4 7h10M18 7h2M4 17h4M12 17h8M18 7a2 2 0 1 0-4 0a2 2 0 0 0 4 0M12 17a2 2 0 1 0-4 0a2 2 0 0 0 4 0" />
export const Loa = () => <Hinh d="M4 9v6h4l5 4V5L8 9H4zM17 9a4 4 0 0 1 0 6" co={22} />
