"""Thử giao diện bản thử trong Chrome với plugin giả: python3 thu/thu-giao-dien.py [ảnh.png]"""
import os, subprocess, sys
from playwright.sync_api import sync_playwright
G = os.path.dirname(os.path.abspath(__file__)); G0 = os.path.dirname(G)
gia = G + '/gia-lap.js'
subprocess.run(['node', '-e', f"import('esbuild').then(e=>e.build({{entryPoints:['src/main.ts'],bundle:true,outfile:'www/thu.js',alias:{{'@capacitor/app':'{gia}','@capacitor/core':'{gia}','@capacitor/local-notifications':'{gia}'}}}}))"], cwd=G0, check=True)
html = open(G0 + '/src/index.html', encoding='utf-8').read().replace('<script src="main.js"></script>', '')
loi = []
def dung(ten, ok):
    print('đạt  ' if ok else 'TRƯỢT', ten); loi.append(ten) if not ok else None
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='vi-VN', timezone_id='Asia/Ho_Chi_Minh', permissions=['clipboard-read', 'clipboard-write'])
    t = c.new_page(); hong = []; t.on('pageerror', lambda e: hong.append(str(e)))
    t.route('http://thu.localhost/', lambda r: r.fulfill(content_type='text/html', body=html))
    t.clock.install(time='2026-12-30T04:00:00Z')
    def nap(): t.goto('http://thu.localhost/'); t.add_script_tag(path=G0 + '/www/thu.js'); t.wait_for_selector('#ket .dong')
    nap(); ket = lambda: t.inner_text('#ket'); quyen = lambda: t.inner_text('#quyen')
    dung('báo quyền thông báo đang tắt', 'Đang tắt' in quyen())
    t.click('#quyen button:has-text("Bật")'); t.click('#quyen button:has-text("Cho phép")'); t.wait_for_function("!document.querySelector('#quyen').innerText.includes('Đang tắt')")
    dung('bật quyền xong thì hết cảnh báo', 'Cho phép' not in quyen())
    dung('có hai kênh, từ vựng nhỏ hơn', t.evaluate("may.kenh.map(k=>k.importance).join()") == '4,2')
    t.click('[data-phut="1"]'); t.wait_for_function('may.dat.size===1'); dung('đặt 1 phút, đang chờ', 'Đang chờ' in ket())
    t.evaluate('may.hien.set(1, thu.lan()[0].luc+1400)'); t.clock.run_for(61_000); t.wait_for_function("document.querySelector('#ket').innerText.includes('lệch 1 giây')"); dung('đo được lệch 1 giây', True)
    t.click('[data-phut="15"]'); t.wait_for_function('may.dat.size===2'); t.clock.run_for(18 * 60_000); t.wait_for_function("document.querySelector('#ket').innerText.includes('có thấy')"); dung('quá giờ mà không thấy thì hỏi lại', True)
    t.click('#ket button:has-text("Không")'); t.wait_for_function("document.querySelector('#ket').innerText.includes('Không nổ')"); dung('ghi được là không nổ', True)
    t.click('#dem'); t.wait_for_function('may.dat.size===8'); dung('thử qua đêm đặt 6 nhắc', 'Đã đặt 6 nhắc' in t.inner_text('#bao'))
    t.fill('#gio', '2026-12-29T07:00'); t.click('#chon button'); t.wait_for_function("document.querySelector('#bao').innerText.includes('đã qua')"); dung('giờ đã qua thì không đặt', t.evaluate('may.dat.size') == 8)
    t.evaluate("may.nghe.localNotificationActionPerformed({actionId:'hoan',notification:{id:3}})"); t.wait_for_function('may.dat.size===9'); dung('bấm Hoãn thì có nhắc mới sau 15 phút', 'Đã bấm Hoãn' in ket())
    t.click('#chep'); t.wait_for_function("document.querySelector('#bao').innerText.includes('Đã chép')"); chep = t.evaluate('navigator.clipboard.readText()'); dung('chép kết quả đủ máy và từng lần', 'Xiaomi' in chep and 'Không nổ' in chep and 'lệch 1 giây' in chep)
    nap(); dung('mở lại app vẫn còn kết quả', 'Không nổ' in ket())
    dung('không tràn ngang', t.evaluate('document.documentElement.scrollWidth<=innerWidth')); dung('nút cao từ 44px', t.evaluate("[...document.querySelectorAll('button')].every(b=>b.offsetHeight>=44)")); dung('không có lỗi mã', not hong)
    if len(sys.argv) > 1: t.screenshot(path=sys.argv[1], full_page=True)
    print(chep); print(hong); b.close()
sys.exit(1 if loi else 0)
