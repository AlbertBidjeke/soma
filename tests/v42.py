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
    page.context.set_offline(True)
    js("hub()")
    assert page.locator(".options button").count()==27
    for num in [21,22,23,26,27,28,29]:
        js("hub()")
        button=page.locator(f"#catalog [data-n='{num}']")
        assert button.get_attribute("data-n")==str(num)
        button.evaluate("e=>e.click()")
        assert js("document.documentElement.scrollWidth<=320"),num
    assert js("todayPlan().list.join('')==='0123401234'")
    js("listenPage();startListening()")
    assert js("""async()=>{const clips=await Promise.all(Object.keys(voiceClips).map(voiceClip));
        return clips.length===104&&clips.every(c=>c.duration>.15&&c.getChannelData(0).some(v=>v>.05))}""")
    assert js("speaking.length===4")
    js("pauseClock()")
    assert js("speaking.length===0")
    js("resumeClock()")
    assert js("clock.paused===false")
    js("home();listenPage();document.querySelector('main .cta').click()")
    assert "Ouça" in page.inner_text("#voiceStatus")
    js("document.querySelector('#exercise .choices button:last-child').click()")
    assert page.inner_text("#voiceStatus")==js("session.qs[0].text")
    for n in range(5):
        answer()
    assert js("!db.operations&&!db.activeSpeed&&totals()[0]===5")
    js("beginEndless(-1)")
    for n in range(15):
        assert js("session.qs[0].i")==n%5
        answer()
    assert js("session.count===15&&session.qs.length===1&&session.results.length===0")
    js("endEndless()")
    assert '15 de 15' in page.inner_text('main')
    js("series(-20,0,{level:2})")
    for n in range(5):
        if n==0:
            js("pauseClock()")
            run(3000)
            js("resumeClock()")
        answer(n!=4)
    assert js("db.operations[2].every(r=>r.length===1&&r[0]===.5)")
    js("speedPage(2)")
    assert page.inner_text("main").count("0,5 s")==4
    for mode,i in [(-15,4),(-17,4),(-18,3)]:
        for l in range(3):
            js(f"series({mode},{i},{{level:{l}}})")
            for n in range(5):
                assert js("document.documentElement.scrollWidth<=320")
                if mode==-18:
                    assert js(r"""(()=>{const q=session.qs[session.pos];return q.search.filter(x=>x===q.text.match(/\d+/)[0]).length===+q.ans})()""")
                if mode==-17:
                    assert js(r"""(()=>{const q=session.qs[session.pos],a=q.text.match(/\d+/g).map(Number),d=a.pop();return a.reduce((s,n)=>s+Math.round(n/d)*d,0)===+q.ans})()""")
                answer(n!=0)
    js("series(-16,2,{level:2})")
    for n in range(3):
        js("reveal()")
        run(2500)
        js("pauseClock()")
        run(5000)
        js("resumeClock()")
        assert page.locator("#prompt .lit").count()==5
        run(1750)
        assert page.locator("#prompt .lit").count()==0
        assert page.locator("#answer .cta").is_disabled()
        cells=js("session.qs[session.pos].ans.match(/../g).map(Number)")
        if n==0:
            cells[-1]=next(i for i in range(25) if i not in cells)
        for k in reversed(cells):
            page.locator("#answer .tiles button").nth(k).evaluate("e=>e.click()")
        js("check()")
        assert page.locator("#feedback .lit").count()==5
        if n==0:
            assert '4 de 5' in page.inner_text("#feedback")
            js("special(-2,[db.errors.at(-1)])")
        if n==1:
            assert js("db.deck.at(-1).size===5")
            js("series(-16,2,{level:2})")
    assert js("validBackup(backupText()).deck.length===1")
    js("db.recent=[[1,1,1],[0,0,0],[1,1,1],[0,1,0],[1,1,1]]; startAdaptive()")
    assert js("db.adaptive.list.filter(x=>x===1).length===4")
    for j in range(3):
        answer()
    js("home();db=JSON.parse(localStorage.getItem('somaV1'));startAdaptive()")
    assert js("session.offset===3&&session.qs.length===7")
    for j in range(7):
        answer()
    assert js("validBackup(backupText()).adaptive.done===10")
    js("db.adaptive.date=day(1)")
    assert js("todayPlan().done===0")
    js("db.stats[0]=[200,200];rankPage()")
    assert 'Mestre' in page.inner_text(".bigscore")
    assert not errors,errors
    print("Offline · 21–29 OK")
