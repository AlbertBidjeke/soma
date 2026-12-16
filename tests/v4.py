"""Test the signed Android content with simulated time and Android messages."""
import gzip
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

html = gzip.decompress(Path("android/channel.soma").read_bytes()[11:-384]).decode()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width":320, "height":740},user_agent="SomaAndroid/2",timezone_id="UTC")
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
    for name in ["home","hub","trail","mentalPage","reviewPage","records","backupPage","monthPage","diagnosis","racePage","reminderPage"]:
        js(name+"()")
        assert js("document.documentElement.scrollWidth<=320"),name
    js("setReminder();setReminder(true);backupPage();exportData()")
    assert signals==["soma:alarm:18:00:0123456:0","soma:off","soma:export"],signals
    js("db.focus=true;race(30,0)")
    assert page.is_hidden("header")
    answer();answer(False)
    run(29000)
    assert js("db.best['0-30']===1 && clock===null")
    js("start(-2)")
    answer()
    assert js("db.deck.length===1 && !due().length")
    for gap in (1,3,7,14):
        page.clock.fast_forward(gap*86400000)
        assert js("due().length===1")
        js("special(-8,due())")
        answer()
    assert js("db.mastered===1 && db.deck.length===0")
    js("special(-4,[{i:1}],{pace:1000});reveal()")
    assert page.locator(".stick").count()==2
    run(1100)
    assert js("document.getElementById('prompt').dataset.frame==='1'")
    run(1100)
    assert page.is_visible("#num")
    js("document.getElementById('num').value=session.qs[0].ans;check();advance()")
    js("special(-5,Array.from({length:15},(_,j)=>({i:j%5})))")
    for n in range(15):
        answer(n!=0)
    assert js("db.assessment.rows[0].hits===2 && db.assessment.rows[4].hits===3")
    js("lesson(0)")
    for n in range(5):
        answer()
    assert js("db.path.length===1")
    js("trail()")
    assert page.locator(".path .current").is_disabled()
    js("monthPage()")
    assert page.locator(".monthly button").count()==31
    js("backupPage();previewBackup('bad')")
    assert js("pendingBackup===null")
    js("""previewBackup(backupText());db.path=[];applyBackup()""")
    assert js("db.path.length===1")
    page.reload()
    assert js("db.path.length===1")
    assert not errors,errors
    print("Soma 4 OK")
    # Traverse the full route on distinct simulated dates, keeping each lesson's generator.
    js("""() => {
        db.path=[];
        for(let stage=0;stage<90;stage++){
            db.path=db.path.map((_,j)=>day(stage-j));
            lesson(stage);
            for(let pos=0;pos<5;pos++){
                session.pos=pos;
                const q=pos===0?session.qs[0]:specialQuestion(session,session.qs[pos].i);
                if(!q.ans || q.level!==Math.floor(stage/30))throw Error('Invalid level');
                trackResult(session,q,true,1);
                session.score++;
            }
            finishClock();
            if(db.path.length!==stage+1)throw Error('Missing stage');
        }
        trail();
    }""")
    assert "Trilha concluída" in page.inner_text("main")
    print("90 stages OK")
