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
    page.set_viewport_size({"width":320,"height":700})
    page.emulate_media(reduced_motion="reduce")
    page.context.set_offline(True)
    run=page.clock.run_for
    def safe():
        assert not errors, errors
        assert js("document.documentElement.scrollWidth<=innerWidth")
        assert js("!!validBackup(backupText())")
    def solve(ok=True):
        q=js("session.qs[session.pos]")
        if q['i']==2:
            js("reveal()")
            run(q['duration'])
        if 'intermediate' in q:
            js("$('num').value=session.qs[session.pos].intermediate;check()")
            assert "dígitos" in page.inner_text("#prompt")
        run(250)
        js("""{const q=session.qs[session.pos];$('num').value="""+(
            "q.decimal?decimalText(q.ans):q.ans" if ok else "'9999999'")+""";check()}""")
        assert js("session.lock") and ("Acertou!" in page.inner_text("#feedback"))==ok,q
        safe()
        js("advance()")
    js("hub();runDrill(66)")
    run(1250)
    js("pauseClock()")
    run(3500)
    assert not js("session.lock")
    js("resumeClock()")
    run(1750)
    assert js("session.lock&&session.expired&&session.score===0")
    safe()
    js("runDrill(69)")
    run(5500)
    solve()
    assert js("db.slow.length===1")
    js("runDrill(70)")
    solve()
    assert js("!db.slow.length")
    for n in [*range(65,70),*range(71,82),81,82]:
        js(f"hub();drillPage({n});runDrill({n},2,8)")
        safe()
        for j in range(10 if n==67 else 11 if n==82 else 6):
            solve(n!=82 or j<8)
        assert "Sessão concluída" in page.inner_text("main"),n
        safe()
    assert js("db.bonus.length===1 && db.survival===8")
    js("hub();runDrill(83)")
    run(500)
    js("$('num').value=session.qs[0].ans;check()")
    run(59500)
    assert js("db.races['0-60'][0][1]===1")
    js("""for(let i=0;i<2;i++)logMilestones({mode:0},{i:0,text:'18 + 7',ans:'25'},false,1,'15');
    progress();milestones()""")
    assert "faltou levar" in page.inner_text("main")
    safe()
    js("db.signDays=Object.fromEntries([0,1,2].map(n=>[day(n),[7,0,0,0]]))")
    assert js("goalForecast(0,21).includes('08/01/2026')")
    js("""for(let k=0;k<3;k++)(db.facts??={})[(k+1)+'x7']={hits:3,total:3,streak:3,ms:500,mastery:true,firstMastery:day(k)}""")
    assert js("pairForecast().includes('Mantendo')")
    js("crossLesson()")
    safe()
    for n in [65,68,71,73,75]:
        js(f"runDrill({n})")
        solve(False)
    safe()
    print("Full rounds, timeouts, pause, bonus, slow review, ranking, projection, backup OK")
