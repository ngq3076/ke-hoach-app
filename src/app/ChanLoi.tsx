import { Component, type ComponentChildren } from 'preact'

// Lỗi của một trang dừng lại ở đây: menu và các trang khác vẫn dùng được.
export class ChanLoi extends Component<{ ten: string; children: ComponentChildren }, { loi: boolean }> {
  state = { loi: false }
  static getDerivedStateFromError = () => ({ loi: true })
  componentDidCatch(loi: unknown) {
    console.error(`Trang "${this.props.ten}" lỗi:`, loi)
  }
  render() {
    return this.state.loi ? <TrangLoi ten={this.props.ten} thuLai={() => this.setState({ loi: false })} /> : this.props.children
  }
}

export const TrangLoi = ({ ten, thuLai }: { ten: string; thuLai: () => void }) => (
  <div class="trang" role="alert">
    <h1>{ten}</h1>
    <p>Trang này đang bị lỗi. Các mục khác vẫn dùng được.</p>
    <button type="button" class="nut" onClick={thuLai}>Thử lại</button>
  </div>
)
