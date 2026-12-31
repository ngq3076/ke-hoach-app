"""Thử giao diện bản thử trong Chrome với plugin giả: python3 thu/thu-giao-dien.py [thư mục ảnh]"""
import os, subprocess, sys
from playwright.sync_api import sync_playwright
G = os.path.dirname(os.path.abspath(__file__)); G0 = os.path.dirname(G)
gia = G + '/gia-lap.js'
subprocess.run(['node', '-e', f"import('esbuild').then(e=>e.build({{entryPoints:['src/main.tsx'],bundle:true,outfile:'www/thu.js',jsx:'automatic',jsxImportSource:'preact',loader:{{'.woff2':'dataurl','.woff':'empty'}},alias:{{'@capacitor/app':'{gia}','@capacitor/core':'{gia}','@capacitor/local-notifications':'{gia}'}}}}))"], cwd=G0, check=True)
html = open(G0 + '/src/index.html', encoding='utf-8').read().replace('<script src="main.js"></script>', '').replace('<link rel="stylesheet" href="main.css">', '<style>' + open(G0 + '/www/thu.css', encoding='utf-8').read() + '</style>')
KHO = os.environ.get('KHO', G0 + '/../../../dictionary/kho/')  # kho từ trên máy; không có thì tải từ GitHub
loi = []
def dung(ten, ok):
    print('đạt  ' if ok else 'TRƯỢT', ten); loi.append(ten) if not ok else None
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='vi-VN', timezone_id='Asia/Ho_Chi_Minh', permissions=['clipboard-read', 'clipboard-write'])
    t = c.new_page(); hong = []; t.on('pageerror', lambda e: hong.append(str(e)))
    t.route('http://thu.localhost/', lambda r: r.fulfill(content_type='text/html', body=html))
    def kho(r):
        f = KHO + r.request.url.split('/kho/')[1]
        r.fulfill(path=f, content_type='application/json', headers={'access-control-allow-origin': '*'}) if os.path.exists(f) else r.continue_(url='https://raw.githubusercontent.com/ngq3076/dictionary/main/kho/' + r.request.url.split('/kho/')[1])
    t.route('**/dictionary**/kho/**', kho)
    t.clock.install(time='2026-12-30T04:00:00Z')  # 11:00 ở Việt Nam
    def nap(h=''): t.goto('about:blank'); t.goto('http://thu.localhost/' + h); t.add_script_tag(path=G0 + '/www/thu.js')
    anh = lambda ten: t.screenshot(path=f'{sys.argv[1]}/{ten}.png') if len(sys.argv) > 1 else None
    tu = lambda: t.evaluate("[...may.dat.values()].filter(n=>n.id>=1e9).sort((a,b)=>a.id-b.id).map(n=>({t:n.title,b:n.largeBody,d:n.extra.duong,l:+n.schedule.at}))")
    def cho_tu(dk): t.clock.run_for(600); t.wait_for_function(f"(()=>{{const n=[...may.dat.values()].filter(n=>n.id>=1e9);return {dk}}})()"); return tu()

    # Phần học từ
    nap(); a = cho_tu('n.length===20'); t.wait_for_selector('text=Học 3 từ')
    dung('mở app là có 3 từ, đặt sẵn nhắc 7 ngày, bỏ giờ 08:00 đã qua', len(a) == 20); dung('nhắc đầu là 12:15 hôm nay, có nghĩa và câu', a[0]['l'] == 1798607700000 and '\n' in a[0]['b'])
    dung('hỏi quyền thông báo lúc mở', t.evaluate('may.quyen') == 'granted'); anh('1-chinh')
    t.click('text=Học 3 từ'); t.wait_for_selector('button:has-text("Nhớ")'); anh('2-hoc')
    t.click('button:has-text("Nhớ")'); t.click('button:has-text("Quên")'); t.click('button:has-text("Nhớ")'); t.wait_for_selector('text=Hiện nghĩa'); anh('3-on')
    t.click('text=Hiện nghĩa'); t.click('button:has-text("Nhớ")'); t.wait_for_selector('text=Xong 3 từ')
    sau = cho_tu('n.length===18'); dung('học hết từ hôm nay thì hôm nay không nhắc nữa, mai có từ ôn che nghĩa', '\n' not in sau[0]['b'] and '\n' in sau[1]['b'])
    t.goto('http://thu.localhost/#/vocab/settings'); t.wait_for_selector('text=Giờ nhắc'); anh('4-cai-dat')
    t.click('[aria-label="Thêm giờ nhắc"]'); t.click('[aria-label="Thêm một từ New Vocab"]'); c1 = cho_tu('n.length===27'); dung('thêm một giờ và một từ thì có thêm nhắc, hôm nay còn từ mới', len(c1) == 27)
    t.evaluate("n=>may.nghe.localNotificationActionPerformed.forEach(h=>h({actionId:'tap',notification:{id:1e9+1,extra:{duong:n}}}))", c1[0]['d']); t.wait_for_selector('.v-tieu h2'); dung('bấm thông báo thì mở đúng từ', t.inner_text('.v-tieu h2') == c1[0]['t'].split('  ')[0])
    t.goto('http://thu.localhost/#/vocab/topic/en/food'); t.wait_for_selector('.v-hang'); anh('5-chu-de'); t.goto('http://thu.localhost/#/vocab/it'); t.wait_for_selector('text=Đang tắt'); anh('6-cntt')
    dung('phần học từ không tràn ngang', t.evaluate('document.documentElement.scrollWidth<=innerWidth')); dung('chỗ chạm cao từ 44px', t.evaluate("[...document.querySelectorAll('main a,main button')].filter(b=>b.offsetHeight<44).map(b=>b.outerHTML.slice(0,80))") == [])
    t.evaluate("localStorage.removeItem('thu-nhac');may.quyen='denied'")

    # Màn đo nhắc
    nap('#/do'); t.wait_for_selector('#ket .dong'); t.evaluate("may.quyen='denied'"); t.clock.run_for(5100); t.wait_for_function("document.querySelector('#quyen').innerText.includes('Đang tắt')"); ket = lambda: t.inner_text('#ket'); quyen = lambda: t.inner_text('#quyen')
    dung('báo quyền thông báo đang tắt', 'Đang tắt' in quyen())
    t.click('#quyen button:has-text("Bật")'); t.click('#quyen button:has-text("Cho phép")'); t.wait_for_function("!document.querySelector('#quyen').innerText.includes('Đang tắt')")
    dung('bật quyền xong thì hết cảnh báo', 'Cho phép' not in quyen())
    dung('hai kênh đều hiện nổi, từ vựng không kêu', t.evaluate("may.kenh.map(k=>k.importance).join()") == '4,4')
    t.click('[data-phut="1"]'); t.wait_for_function('thu.lan().length===1'); dung('đặt 1 phút, đang chờ', 'Đang chờ' in ket())
    t.evaluate('may.hien.set(1, thu.lan()[0].luc+1400)'); t.clock.run_for(61_000); t.wait_for_function("document.querySelector('#ket').innerText.includes('lệch 1 giây')"); dung('đo được lệch 1 giây', True)
    t.click('[data-phut="15"]'); t.wait_for_function('thu.lan().length===2'); t.clock.run_for(18 * 60_000); t.wait_for_function("document.querySelector('#ket').innerText.includes('có thấy')"); dung('quá giờ mà không thấy thì hỏi lại', True)
    t.click('#ket button:has-text("Không")'); t.wait_for_function("document.querySelector('#ket').innerText.includes('Không nổ')"); dung('ghi được là không nổ', True)
    t.click('#dem'); t.wait_for_function('thu.lan().length===8'); dung('thử qua đêm đặt 6 nhắc', 'Đã đặt 6 nhắc' in t.inner_text('#bao'))
    t.fill('#gio', '2026-12-29T07:00'); t.click('#chon button'); t.wait_for_function("document.querySelector('#bao').innerText.includes('đã qua')"); dung('giờ đã qua thì không đặt', t.evaluate('thu.lan().length') == 8)
    t.evaluate("may.nghe.localNotificationActionPerformed.forEach(h=>h({actionId:'hoan',notification:{id:3}}))"); t.wait_for_function('thu.lan().length===9'); dung('bấm Hoãn thì có nhắc mới sau 15 phút', 'Đã bấm Hoãn' in ket())
    t.click('#chep'); t.wait_for_function("document.querySelector('#bao').innerText.includes('Đã chép')"); chep = t.evaluate('navigator.clipboard.readText()'); dung('chép kết quả đủ máy và từng lần', 'Xiaomi' in chep and 'Không nổ' in chep and 'lệch 1 giây' in chep and 'bấm 1' in chep)
    nap('#/do'); t.wait_for_selector('#ket .dong'); dung('mở lại app vẫn còn kết quả', 'Không nổ' in ket())
    dung('không tràn ngang', t.evaluate('document.documentElement.scrollWidth<=innerWidth')); dung('nút cao từ 44px', t.evaluate("[...document.querySelectorAll('button')].every(b=>b.offsetHeight>=44)")); dung('không có lỗi mã', not hong)
    anh('7-do')
    print(chep); print(hong); b.close()
sys.exit(1 if loi else 0)
