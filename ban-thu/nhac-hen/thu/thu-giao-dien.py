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
    goi = lambda dk: (t.clock.run_for(600), t.wait_for_function(f"(()=>{{const g=may.goi;return g&&({dk})}})()"), t.evaluate('may.goi'))[2]

    # Phần học từ
    nap('#/vocab'); g = goi('Object.keys(g.moi).length===7'); t.wait_for_selector('text=Học 3 từ'); NAY = '2026-12-30'
    k = g['moi'][NAY]; dung('mở app là gửi ra ngoài đủ 7 ngày, mỗi ngày 3 từ', all(len(n) == 3 for n in g['moi'].values())); dung('từ gửi ra có nghĩa, câu, đường mở', all(g['tu'][k[0]][x] for x in ('w', 'nghia', 'cau', 'duong')))
    dung('hỏi quyền thông báo lúc mở', t.evaluate('may.quyen') == 'granted'); anh('1-chinh')
    t.click('text=Học 3 từ'); t.wait_for_selector('button:has-text("Nhớ")'); anh('2-hoc')
    t.click('button:has-text("Nhớ")'); t.click('button:has-text("Quên")'); t.click('button:has-text("Nhớ")'); t.wait_for_selector('text=Hiện nghĩa'); anh('3-on')
    t.click('text=Hiện nghĩa'); t.click('button:has-text("Nhớ")'); t.wait_for_selector('text=Xong 3 từ')
    g = goi("Object.values(g.tu).filter(t=>t.den==='2026-12-31').length===3"); dung('học xong thì gói ngoài app biết mai phải ôn', True)
    t.goto('http://thu.localhost/#/vocab/settings'); t.wait_for_selector('text=Giờ nhắc'); t.click('text=Thêm >> nth=-1'); dung('nút thêm widget', t.evaluate('may.widget') is True); anh('4-cai-dat')
    t.click('[aria-label="Thêm giờ nhắc"]'); t.click('[aria-label="Thêm một từ New Vocab"]'); g = goi("g.gio.length===4&&g.moi['2026-12-30'].length===4"); dung('đổi giờ, đổi số từ thì gửi lại gói', True)
    moi = [x for x in g['moi'][NAY] if 'den' not in g['tu'][x]][0]
    t.evaluate("k=>{may.tra.push({k,luc:Date.now(),nho:true,nguon:'widget'});may.nghe.tra.forEach(h=>h())}", moi); goi(f"g.tu[{moi!r}]?.den==='2026-12-31'"); dung('bấm Nhớ ngoài app thì vào nhật ký, hàng chờ hết', t.evaluate("may.tra.length===0&&JSON.parse(localStorage.vocab_reviews).length===5"))
    d = g['tu'][moi]; t.evaluate("d=>may.nghe.mo.forEach(h=>h({duong:d,tu:'nhac'}))", d['duong']); t.wait_for_selector('.v-tieu h2'); dung('chạm thông báo thì mở đúng từ', t.inner_text('.v-tieu h2') == d['w'])
    t.goto('http://thu.localhost/#/vocab'); t.click('text=Đố từ'); t.wait_for_selector('.v-chon4 button'); anh('8-do-tu')
    for i in range(4):
        t.click('.v-chon4 button >> nth=0'); t.wait_for_selector('text=Tiếp'); (anh('9-do-tu-xong') if i == 0 else None); t.click('text=Tiếp')
    t.wait_for_selector('text=/Đúng \\d \\/ 4/'); anh('10-do-tu-het'); dung('đố hết lượt, đủ 4 câu', True)
    t.goto('http://thu.localhost/#/vocab/topic/en/food'); t.wait_for_selector('.v-hang'); anh('5-chu-de'); t.goto('http://thu.localhost/#/vocab/it'); t.wait_for_selector('text=Đang tắt'); anh('6-cntt')
    dung('phần học từ không tràn ngang', t.evaluate('document.documentElement.scrollWidth<=innerWidth')); dung('chỗ chạm cao từ 44px', t.evaluate("[...document.querySelectorAll('main a,main button')].filter(b=>b.offsetHeight<44).map(b=>b.outerHTML.slice(0,80))") == [])
    t.evaluate("localStorage.removeItem('thu-nhac');may.quyen='denied'")

    # Ghi nhanh, Hôm nay
    t.goto('http://thu.localhost/#/'); t.click('[aria-label="Ghi nhanh"]'); t.fill('textarea', 'mai 3h họp nhóm\nt7 nộp bài\nmua bút'); t.wait_for_selector('text=Chưa rõ: 3h'); anh('11-ghi-nhanh')
    t.click('text=15:00'); t.click('.g-dong >> nth=0'); anh('12-sua'); t.click('text=Lưu 3 mục'); t.wait_for_selector('text=Đã lưu 3 mục'); anh('13-hom-nay')
    cho = lambda dk: t.wait_for_function(f"(()=>{{const v=may.viec,m=JSON.parse(localStorage.data_events??'[]').concat(JSON.parse(localStorage.data_tasks??'[]'));return {dk}}})()")
    cho('v.nhac.length===1'); n = t.evaluate('may.viec.nhac[0]'); dung('mục có giờ thì đặt nhắc đúng 15:00 mai, chỉ có ngày thì không', n['luc'] == 1798704000000 and n['gio'].startswith('15:00'))
    toi = t.evaluate('may.viec.toi'); dung('nhắc tối 21:00 có mục mai và việc chưa có ngày', toi[0]['luc'] == 1798639200000 and [d['mai'] for d in toi[0]['dong']] == [True, False])
    dung('màn Hôm nay không tràn ngang, chỗ chạm từ 44px', t.evaluate("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('main button')].every(b=>b.offsetHeight>=44)"))
    mo = lambda d: t.evaluate("d=>may.nghe.mo.forEach(h=>h({duong:d,tu:'viec'}))", d)
    mo('#/muc/' + n['muc']); t.wait_for_selector('[role=dialog] >> text=Xóa'); dung('chạm nhắc thì mở đúng mục', t.input_value('[role=dialog] input[type=text]') == 'Họp nhóm')
    t.click('[role=dialog] >> text=Xóa'); cho('v.nhac.length===0'); dung('xóa mục thì gỡ nhắc', True); t.click('text=Hoàn tác'); cho('v.nhac.length===1'); dung('hoàn tác thì đặt lại nhắc', True)
    but = t.evaluate("JSON.parse(localStorage.data_tasks).find(m=>m.ten==='Mua bút').id")
    bam = lambda viec, them=0: t.evaluate("([muc,viec,them])=>{may.dem=(may.dem??0)+1;may.traViec.push({muc,viec,luc:Date.now()+may.dem,den:Date.now()+them});may.nghe.traViec.forEach(h=>h())}", [but, viec, them])
    bam('hoan', 9e5); cho("v.nhac.some(n=>n.hoan===1)&&may.traViec.length===0"); bam('hoan', 9e5); cho('v.nhac.some(n=>n.hoan===2)'); dung('bấm Hoãn ngoài app hai lần thì vào dữ liệu, đếm đúng 2', True)
    mo(f'#/muc/{but}/ket'); t.wait_for_selector('text=Khó bắt đầu'); anh('14-ket'); t.click('text=Khó bắt đầu'); t.fill('[role=dialog] input', 'Mở danh sách'); t.click('[role=dialog] >> text=Lưu'); cho("v.nhac.some(n=>n.hoan===0&&n.buoc==='Mở danh sách')"); dung('khó bắt đầu thì nhắc sau có bước 10 phút đầu', True)
    mo('#/toi'); t.wait_for_selector('h1:has-text("Mai có gì")'); anh('15-toi'); dung('màn buổi tối không tràn ngang, chỗ chạm từ 44px', t.evaluate("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('main button,main a')].every(b=>b.offsetHeight>=44)"))
    t.click('[aria-label="Để sau: Mua bút"]'); cho('v.toi[0].dong.length===1'); dung('để sau thì tối nay không hỏi lại', True)
    bam('xong'); cho("!v.con.includes(%r)&&m.find(x=>x.id===%r).xong" % (but, but)); dung('bấm Xong ngoài app thì việc xong, hết nhắc', True)
    t.goto('http://thu.localhost/#/tools'); t.wait_for_selector('text=Nhắc tối'); anh('16-tien-ich'); t.fill('input[type=time]', '20:30'); t.dispatch_event('input[type=time]', 'change'); cho('v.toi[0]?.luc===1798637400000'); t.click('input[type=checkbox]'); cho('v.toi.length===0'); dung('đổi giờ, tắt nhắc tối', True)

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
    t.click('#chep'); t.wait_for_function("document.querySelector('#bao').innerText.includes('Đã chép')"); chep = t.evaluate('navigator.clipboard.readText()'); dung('chép kết quả đủ máy và từng lần', 'Xiaomi' in chep and 'Không nổ' in chep and 'lệch 1 giây' in chep and 'mở app 1' in chep)
    nap('#/do'); t.wait_for_selector('#ket .dong'); dung('mở lại app vẫn còn kết quả', 'Không nổ' in ket())
    dung('không tràn ngang', t.evaluate('document.documentElement.scrollWidth<=innerWidth')); dung('nút cao từ 44px', t.evaluate("[...document.querySelectorAll('button')].every(b=>b.offsetHeight>=44)")); dung('không có lỗi mã', not hong)
    anh('7-do')
    print(chep); print(hong); b.close()
sys.exit(1 if loi else 0)
