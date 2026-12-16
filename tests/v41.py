"""Test the signed Android content with simulated time and Android messages."""
import gzip
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

html = gzip.decompress(Path("android/channel.soma").read_bytes()[11:-384]).decode()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width":320, "height":740},user_agent="SomaAndroid/2 SomaHaptics",timezone_id="UTC")
    errors,signals=[],[]
    page.on('pageerror',lambda error:errors.append(error))
    page.on('dialog',lambda d:(signals.append(d.message),d.accept()))
    page.route("https://soma.invalid/",lambda route:route.fulfill(content_type="text/html",body=html))
    page.clock.install(time="2026-01-01T10:00:00Z")
    page.goto("https://soma.invalid/")
    page.set_default_timeout(3000)
    page.clock.pause_at("2026-01-01T10:00:10Z")
    js=page.evaluate
    run=page.clock.run_for
    def answer(ok=True):
        q=js("session.qs[session.pos]")
        if q.get("duration"):
            js("reveal()")
            run(q["duration"]+300)
        if q["i"]==1 and not q.get("frames"):
            js("digits=session.qs[session.pos].ans.split('').map(Number)")
        else:
            js("document.getElementById('num').value="+(q['ans'] if ok else "'999999999'"))
        run(500)
        js("check()")
        if not js("session.limit||false"):
            js("advance()")
    js("hub()")
    assert page.locator(".options button").count()>=19
    assert page.locator("#more").count()==1
    for num in [14,15,17,18]:
        js("hub()")
        page.locator(f"#catalog [data-n='{num}']").evaluate("e=>e.click()")
        assert js("document.documentElement.scrollWidth<=320"),num
    js("db.buzz=true;db.audio=true;cue(true);cue(false);db.buzz=false;db.audio=false")
    assert signals==["soma:tap","soma:miss"]
    js("series(-9,0,{terms:10,level:2,pace:500})")
    js("reveal()")
    for n in range(10):
        assert int(page.inner_text(".flashnumber"))==js(f"session.qs[0].frames[{n}]")
        run(500)
    js("document.getElementById('num').value='0';check()")
    assert page.locator(".steps li").count()==10
    js("teacherPage()")
    assert 'Você respondeu 0' in page.inner_text("main")
    js("special(-2,[db.errors[0]])")
    answer()
    assert js("db.deck.length===1")
    js("series(-10,0,{base:7},10)")
    for n in range(10):
        assert page.inner_text("#prompt").startswith("7 ×")
        answer(n!=0)
        if n==0:
            assert js("tablePairs(7).some(p=>p.f?.hits===0&&p.weight===9)")
    assert js("Object.values(db.facts).reduce((n,v)=>n+v.total,0)===10")
    js("series(-11,0,{level:1})")
    for n in range(5):
        answer(n!=0)
    assert js("db.duels[1].hits===4")
    js("series(-11,0,{level:1})")
    for n in range(5):
        run(1000)
        answer()
    assert "superou" in page.inner_text("main")
    js("series(-12,4,{level:1})")
    for n in range(5):
        assert js("session.qs[session.pos].steps.length===3")
        answer()
    assert js("db.moneyHits===5")
    js("calendarPage()")
    assert page.locator(".heat button").count()==84
    assert page.locator(".heat button.heat4").count()==1
    js("medalsPage()")
    assert page.locator(".earned").count()>=1
    js("db.trend=names.map(()=>Array(10).fill(0).concat(Array(10).fill(1)));indexPage()")
    assert "+100 pts" in page.inner_text("main")
    assert js("validBackup(backupText()).duels[1].hits===5")
    assert not errors,errors
    print("Features 11–19 OK")
