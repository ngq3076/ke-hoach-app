"""Thử giao diện bản thử trong Chrome với plugin giả: python3 thu/thu-giao-dien.py [thư mục ảnh]"""
import os, subprocess, sys
from playwright.sync_api import sync_playwright
G = os.path.dirname(os.path.abspath(__file__)); G0 = os.path.dirname(G)
gia = G + '/gia-lap.js'
subprocess.run(['node', '-e', f"import('esbuild').then(e=>e.build({{entryPoints:['src/main.tsx'],bundle:true,outfile:'www/thu.js',jsx:'automatic',jsxImportSource:'preact',loader:{{'.woff2':'dataurl','.woff':'empty'}},alias:{{'@capacitor/app':'{gia}','@capacitor/core':'{gia}','@capacitor/filesystem':'{gia}','@capacitor/share':'{gia}','@capacitor-community/text-to-speech':'{gia}','@capacitor/local-notifications':'{gia}'}}}}))"], cwd=G0, check=True)
html = open(G0 + '/src/index.html', encoding='utf-8').read().replace('<script src="main.js"></script>', '').replace('<link rel="stylesheet" href="main.css">', '<style>' + open(G0 + '/www/thu.css', encoding='utf-8').read() + '</style>')
KHO = os.environ.get('KHO', G0 + '/../../../dictionary/kho/')  # kho từ trên máy; không có thì tải từ GitHub
loi = []
def dung(ten, ok):
    print('đạt  ' if ok else 'TRƯỢT', ten); loi.append(ten) if not ok else None
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='vi-VN', timezone_id='Asia/Ho_Chi_Minh', permissions=['clipboard-read', 'clipboard-write'])
    t = c.new_page(); t.set_default_timeout(8000); hong = []; t.on('pageerror', lambda e: hong.append(str(e)))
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
    t.goto('http://thu.localhost/#/vocab'); t.click('text=Nghe rồi gõ'); t.wait_for_function("may.doc?.length===1")
    t.fill('[aria-label="Từ nghe được"]', t.evaluate('may.doc[0]').upper()); t.keyboard.press('Enter'); t.wait_for_selector('.v-dung'); anh('10b-nghe-go'); t.keyboard.press('Enter'); t.wait_for_function("may.doc.length===2"); dung('nghe rồi gõ: gõ đúng thì sang từ kế, tự đọc', True)
    t.evaluate('may.khongGiong=true'); t.click('[aria-label="Nghe"]'); t.click('text=Cài giọng'); dung('không có giọng thì mở chỗ cài', t.evaluate('may.caiGiong') is True); t.evaluate('may.khongGiong=false')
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

    # Kế hoạch, Lịch, Ghi chú, Tiện ích
    di = lambda h, cho_: (t.goto('http://thu.localhost/' + h), t.wait_for_selector(cho_))
    vua = lambda ten: dung(f'{ten}: không tràn ngang, chỗ chạm từ 44px', t.evaluate("document.documentElement.scrollWidth<=innerWidth&&![...document.querySelectorAll('main button,main a,main select,main input:not([type=checkbox]):not([type=file])')].some(b=>b.offsetHeight<44)"))
    di('#/plan/new', 'text=Lưu mốc'); t.fill('text=Tên >> input', 'Nộp đồ án'); t.fill('input[type=date]', '2027-01-08'); t.fill('input[type=time]', '14:00'); t.click('button:has-text("Nộp bài")'); t.wait_for_selector('[aria-label="Bước 5"]'); anh('20-soan-moc'); vua('tạo mốc')
    t.click('text=Lưu mốc'); t.wait_for_selector('text=Xong 0 / 5 bước'); anh('21-moc'); vua('chi tiết mốc')
    moc = "JSON.parse(localStorage.data_milestones).find(m=>m.ten==='Nộp đồ án')"; cb = t.evaluate(f"JSON.parse(localStorage.data_tasks).filter(x=>x.moc==={moc}.id).map(x=>x.ten+' '+x.ngay+' '+x.gio)"); dung('mẫu ra đúng giờ từng bước', cb[0] == 'Chốt dàn ý 2027-01-02 20:00' and cb[4] == 'Nộp 2027-01-08 14:00')
    t.click('[aria-label="Xong Chốt dàn ý"]'); t.wait_for_selector('text=Xong 1 / 5 bước'); t.click('text=Sửa'); t.fill('input[type=date]', '2027-01-10'); t.click('text=Lưu mốc'); t.wait_for_selector('text=Chủ Nhật, 10/1/2027')
    cb = t.evaluate(f"JSON.parse(localStorage.data_tasks).filter(x=>x.moc==={moc}.id).map(x=>x.ngay)"); dung('dời mốc thì bước chưa xong dời theo', cb == ['2027-01-02', '2027-01-06', '2027-01-08', '2027-01-09', '2027-01-10'])
    t.click('text=Xóa'); t.wait_for_selector('text=Mốc đã xóa'); t.click('text=Hoàn tác'); t.wait_for_selector('text=Xong 1 / 5 bước'); dung('xóa mốc rồi hoàn tác thì đủ bước', True)
    di('#/plan', 'h1:has-text("Kế hoạch")'); anh('22-ke-hoach'); vua('kế hoạch'); di('#/plan/templates', 'text=Tên mẫu'); t.click('text=Trước 6 ngày'); anh('23-mau'); vua('mẫu')
    di('#/calendar/terms', 'text=Chưa có học kỳ'); t.click('text=Thêm học kỳ'); t.wait_for_selector('text=Số tuần'); t.fill('input[type=text]', 'HK2'); t.fill('input[type=date]', '2026-12-30'); t.click('text=Thêm khoảng nghỉ'); t.fill('[aria-label^="Nghỉ từ"]', '2027-01-11'); t.fill('[aria-label^="Nghỉ đến"]', '2027-01-17'); anh('24-hoc-ky'); vua('học kỳ'); t.click('button:text-is("Lưu")')
    t.wait_for_selector('text=Thứ Hai, 28/12/2026'); t.click('text=Thêm môn'); t.wait_for_selector('text=Buổi trong tuần'); t.fill('text=Tên >> input', 'Toán rời rạc'); t.fill('text=Phòng >> input', 'A101'); t.select_option('[aria-label="Thứ"]', '4'); anh('25-mon'); vua('môn'); t.click('button:text-is("Lưu")'); t.wait_for_selector('text=Thứ Năm, tiết 1 đến 3'); anh('26-ds-mon')
    t.click('text=Giờ từng tiết'); t.wait_for_selector('text=Tiết 12'); vua('giờ tiết'); t.fill('[aria-label="Tiết 1 bắt đầu"]', '07:15'); t.dispatch_event('[aria-label="Tiết 1 bắt đầu"]', 'change')
    cho("v.nhac.some(n=>n.ten==='Toán rời rạc'&&n.than.includes('07:15')&&n.than.includes('A101'))"); dung('buổi học có nhắc theo giờ tiết mới, có phòng', True)
    n = t.evaluate("may.viec.nhac.filter(n=>n.ten==='Toán rời rạc').map(n=>new Date(n.luc).toLocaleDateString('sv'))"); dung('tuần nghỉ không nhắc', n[:3] == ['2026-12-31', '2027-01-07', '2027-01-21'])
    di('#/calendar', 'h1:has-text("Lịch")'); t.wait_for_selector('text=Tuần 1'); anh('27-lich'); vua('lịch tuần'); t.click('.l-ds a:has-text("Toán rời rạc")'); t.wait_for_selector('text=Buổi này'); anh('28-buoi'); vua('chi tiết buổi')
    t.click('text=Nghỉ buổi này'); t.wait_for_selector('text=Nghỉ Thứ Năm'); t.click('text=Hoàn tác'); t.click('text=Đổi ngày, giờ, phòng'); t.fill('input[type=date]', '2027-01-01'); t.fill('text=Bắt đầu >> input', '13:00'); dung('đổi giờ bắt đầu thì giờ kết thúc đi theo', t.input_value('text=Kết thúc >> input') == '15:15'); t.click('button:text-is("Lưu")'); t.wait_for_selector('text=Trả về như cả chuỗi')
    di('#/calendar/new', 'text=Lặp lại'); t.fill('text=Tên >> input', 'Web FE'); t.click('button:has-text("Dạy")'); t.click('text=Trợ giảng'); t.fill('input[type=date]', '2027-01-01'); t.fill('text=Bắt đầu >> input', '14:00'); t.fill('text=Kết thúc >> input', '16:00'); t.select_option('text=Lặp lại >> select', 'tuan'); anh('29-them-buoi'); vua('thêm buổi'); t.click('button:text-is("Lưu")'); t.wait_for_selector('text=Hằng tuần')
    di('#/calendar', 'h1:has-text("Lịch")'); t.click('[aria-label^="Thứ Sáu, 1/1/2027"]'); t.wait_for_selector('.l-ds >> text=Web FE'); dung('bấm một ngày thì chỉ hiện ngày đó', t.locator('.l-ds h2').count() == 1); anh('30-ngay')
    t.click('text=Thêm sự kiện'); t.wait_for_selector('text=Lặp lại'); dung('thêm sự kiện đúng ngày đang chọn', t.input_value('input[type=date]') == '2027-01-01'); t.fill('text=Tên >> input', 'Mua quà'); t.fill('textarea', 'Gói giấy đỏ'); vua('thêm sự kiện'); t.click('button:text-is("Lưu")'); t.wait_for_selector('text=Gói giấy đỏ'); dung('sự kiện không giờ thì chỉ ghi, không nhắc', not t.evaluate("may.viec.nhac.some(n=>n.ten==='Mua quà')"))
    di('#/calendar/class/new', 'text=Tên môn'); t.fill('text=Tên môn >> input', 'Mạng máy tính'); t.select_option('label:has-text("Thứ") >> select', '2'); t.select_option('label:has-text("Từ tiết") >> select', '10'); t.select_option('label:has-text("Đến tiết") >> select', '12'); t.fill('text=Từ ngày >> input', '2026-12-29'); t.fill('text=Phòng >> input', 'B2.01'); t.click('text=Thêm giai đoạn'); t.fill('[aria-label="Giai đoạn 1 từ ngày"]', '2027-01-05'); t.fill('[aria-label="Giai đoạn 1 đến ngày"]', '2027-01-12'); anh('30b-lich-hoc'); vua('thêm lịch học'); t.click('button:text-is("Lưu")')
    cho("v.nhac.some(n=>n.ten==='Mạng máy tính'&&n.than.includes('Trực tuyến'))"); dung('lịch học có nhắc, kèm hình thức', True)
    di('#/calendar', 'h1:has-text("Lịch")'); t.click('button:text-is("Tháng")'); t.click('button:text-is("Lịch học")'); t.click('[aria-label="Tháng sau"]') if 'Tháng 12' in t.inner_text('.l-ten') else None; o = lambda d: t.inner_text(f'[aria-label*=", {d}/1/2027"]'); dung('bảng chỉ có tiết và phòng, tuần trực tuyến khác tuần thường', 'T10-12' in o(5) and 'Trực tuyến' in o(5) and 'B2.01' in o(19) and 'Mạng' not in o(5)); dung('chế độ lịch học không có sự kiện riêng', 'Web FE' not in t.inner_text('main')); anh('30c-thang'); vua('lịch tháng')
    t.click('button:text-is("Cá nhân")'); dung('chế độ cá nhân không có lịch học', 'Mạng máy tính' not in t.inner_text('main') and 'Web FE' in t.inner_text('main')); t.click('button:text-is("Cả hai")')
    t.set_viewport_size({'width': 1280, 'height': 800}); t.click('button:text-is("Tuần")'); anh('31-lich-rong'); dung('lịch tuần trên màn rộng không tràn', t.evaluate('document.documentElement.scrollWidth<=innerWidth')); t.goto('http://thu.localhost/#/notes'); t.wait_for_selector('text=Ý tưởng'); anh('32-ghi-chu-rong'); t.set_viewport_size({'width': 390, 'height': 844})
    di('#/notes/new', 'textarea'); t.fill('textarea', 'Mua sách giải tích\nở hiệu gần trường'); t.click('button:has-text("Học")'); t.clock.run_for(700); anh('33-soan'); vua('soạn ghi chú'); t.click('[aria-label="Quay lại"]'); t.wait_for_selector('main a:has-text("Mua sách giải tích")'); t.fill('[aria-label="Ý mới"]', 'Làm app nấu ăn'); t.press('[aria-label="Ý mới"]', 'Enter'); t.click('text=Thành việc'); t.wait_for_selector('text=Đã thành việc'); anh('34-ghi-chu'); vua('ghi chú')
    dung('ghi chú tự lưu, ý thành việc', t.evaluate("JSON.parse(localStorage.data_notes).some(n=>n.ten==='Mua sách giải tích'&&n.nhan==='hoc')&&JSON.parse(localStorage.data_tasks).some(n=>n.ten==='Làm app nấu ăn')"))
    di('#/search', 'input[type=search]'); t.fill('input[type=search]', 'giai tich'); t.wait_for_selector('main a:has-text("Mua sách")'); t.fill('input[type=search]', 'do an'); t.wait_for_selector('main a:has-text("Nộp đồ án")'); anh('35-tim'); vua('tìm'); dung('tìm không dấu ra ghi chú và mốc', True)
    di('#/tools/labels', '[aria-label="Tên nhãn Dự án"]'); t.click('[aria-label="Đổi màu Dự án"]'); anh('36-nhan'); vua('nhãn'); t.click('[aria-label="Xóa nhãn Dự án"]'); t.wait_for_selector('text=Đã xóa nhãn'); di('#/tools/trash', '[aria-label="Khôi phục Dự án"]'); anh('37-thung-rac'); vua('thùng rác'); t.click('[aria-label="Khôi phục Dự án"]'); t.wait_for_selector('[aria-label="Khôi phục Dự án"]', state='detached'); dung('khôi phục nhãn từ thùng rác', True)
    di('#/tools/data', 'text=Xuất dữ liệu'); t.click('text=Xuất dữ liệu'); t.wait_for_function('may.chiaSe'); tep = t.evaluate('may.tep.data'); dung('xuất đủ bảng', all(x in tep for x in ('data_terms', 'notes_ideas', 'data_events', 'vocab_reviews'))); vua('sao lưu')
    di('#/', 'text=Học tiếng Anh'); anh('38-hom-nay'); vua('hôm nay')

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
