from playwright.sync_api import sync_playwright
import http.server,threading
server=http.server.HTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('shutil').which('chromium'))
 t=b.new_page(viewport={'width':1280,'height':850})
 t.set_default_timeout(2000)
 t.on('pageerror',lambda e:print(e))
 t.goto('http://127.0.0.1:%d/'%server.server_port)
 t.set_viewport_size({'width':360,'height':800})
 t.click('.hero button')
 for j in range(10):
  q=t.evaluate("session.qs[session.pos]")
  if q['i']==1:
   for col,d in enumerate(q['ans'].zfill(4)):
    rod=t.locator('.rod').nth(col).locator('button')
    if int(d)>=5: rod.first.click()
    if int(d)%5: rod.nth(int(d)%5).click()
  else:
   if q['i']==2:t.click('#memory button');t.wait_for_selector('#num',timeout=8000)
   t.fill('#num',q['ans'] if j else '0')
  t.click('form .cta')
  assert t.evaluate('document.documentElement.scrollWidth')<=360
  t.click('#next')
 assert '9 de 10' in t.inner_text('main')
 t.reload();t.click('#prog');t.click('.note button')
 t.fill('#num',t.evaluate('session.qs[0].ans'));t.click('form .cta');t.click('#next')
 assert t.evaluate("[db.errors.length,totals()]")==[0,[10,11]]
 assert t.evaluate("db.days[day()].attempts")==11
 t.evaluate("navigator.serviceWorker.ready.then(()=>true)")
 t.context.set_offline(True)
 t.reload()
 t.click('#prog')
 assert t.locator('.week b').last.inner_text()=='11'
 print('Treino, revisão, histórico e modo offline OK')
