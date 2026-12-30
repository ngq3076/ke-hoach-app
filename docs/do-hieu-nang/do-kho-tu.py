# Đo trong Chrome giả lập điện thoại: CPU chậm 4 lần, mạng 4G. Chạy may-chu.mjs trước.
from playwright.sync_api import sync_playwright
JS=open(__file__.replace('do-kho-tu.py', 'do-kho-tu.js'), encoding='utf-8').read()
NET={'4G tốt (9 Mbps, 60 ms)':(9e6/8,60),'4G yếu (1,6 Mbps, 150 ms)':(1.6e6/8,150)}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for n,(bw,lat) in NET.items():
        pg=b.new_context().new_page(); pg.goto('http://127.0.0.1:8099/'); c=pg.context.new_cdp_session(pg)
        c.send('Network.enable'); c.send('Network.emulateNetworkConditions',{'offline':False,'latency':lat,'downloadThroughput':bw,'uploadThroughput':bw/2})
        c.send('Emulation.setCPUThrottlingRate',{'rate':4})
        print(n); 
        for k,v in pg.evaluate(JS).items(): print('   ',k,v)
    b.close()
