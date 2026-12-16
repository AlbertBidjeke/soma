"""Exercise all personal study features against the signed offline app."""
import gzip
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright


html = gzip.decompress(Path("android/channel.soma").read_bytes()[11:-384]).decode()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 320, "height": 700}, has_touch=True,
                            user_agent="SomaAndroid/2 SomaHaptics")
    errors = []
    page.on("pageerror", lambda e: errors.append(e))
    page.route("https://soma.invalid/", lambda route: route.fulfill(content_type="text/html", body=html))
    page.clock.install(time="2026-01-01T10:00:00Z")
    page.goto("https://soma.invalid/")
    page.set_default_timeout(3500)
    page.context.set_offline(True)
    page.clock.pause_at("2026-01-01T10:00:10Z")
    js, run = page.evaluate, page.clock.run_for

    def click(selector):
        page.locator(selector).first.evaluate("e=>e.click()")

    def answer(ok=True):
        js("$('num').value=" + ("session.qs[session.pos].ans" if ok else "'999999'") + ";check()")

    assert page.is_visible(".today .art")
    click("#settings")
    assert page.locator("#preferences button").count() == 6
    click("#preferences button")
    click("main .ghost")
    assert page.is_visible("#preferences")
    click("#inicio")
    for n in [61,64]:
        js(f"hub();$('find').value='{n}';filterModes()")
        assert page.locator("#catalog button:visible").count() == 1
        click("#catalog button:visible")
        assert js("document.documentElement.scrollWidth<=320")

    for i, base in enumerate([7, 7, 8, 8]):
        js(f"openBridge({i+5})")
        assert js("$('walk').example.ans") == "56"
        click(".revealStep")
        click(".revealStep")
        assert page.inner_text(".factorPath .current b") == "56"
        for n, sample in enumerate(js(f"Array.from({{length:98}},(_,j)=>factorExample(j+2,{i}))"), 2):
            data = sample["bridge"]["values"]
            assert int(sample["ans"]) == base * n
            assert all(count*n == value for count, value in data)
    for i in [0, 1]:
        js("factorPage()")
        click(f"#pairChoice button:nth-child({i+1})")
        click(".focusTable .cta")
        assert js("session.base") == 7+i

    js("studyPage()")
    click(".priority")
    click(".focusTable .cta")
    for i in range(10):
        q = js("session.qs[session.pos]")
        assert q["text"].startswith(str(7+i%2)+" ×")
        assert int(q["ans"]) == (7+i%2) * int(q["text"].split()[-1])
        run(1000 if i < 5 else 2000)
        if i < 2:
            click(".star")
        answer(i != 0)
        assert page.inner_text(".factorPath .current b") == q["ans"]
        click("#next")
    assert "4/5 acertos" in page.inner_text("main")
    assert "5/5 acertos" in page.inner_text("main")
    assert js("batches('pair').map(x=>[x.pct,x.ms])") == [[80, 1000], [100, 2000]]
    js("pacePage()")
    assert "2,0 s · 100%" in page.inner_text("#batchRead")
    click(".pacePlot button")
    assert "1,0 s · 80%" in page.inner_text("#batchRead")
    js("notebook(0)")
    assert page.locator(".mistake").count() == 1
    click(".mistake .cta")
    answer()
    click("#next")
    js("notebook()")
    assert js("db.errors.length===0 && db.paces.pair.length===10 && db.deck.length===1")
    js("favoritesPage(1)")
    click(".folders summary")
    page.fill("#folderLabel", "Treino × 7")
    click(".folders button")
    page.locator(".moveFolder select").first.select_option("0")
    page.select_option("#whichFolder", "0")
    assert page.locator(".shelf").count() == 1
    click("main .cta")
    assert js("session.qs.length===1 && session.folder===0")
    click("main .ghost")
    assert page.input_value("#whichFolder") == "0"
    js("$('folderLabel').value='Semana 2';editFolder(0)")
    assert js("validBackup(backupText()).saved[0].folder") == "Semana 2"
    js("dropFolder(0)")
    assert js("db.saved.length===2 && !db.saved[0].folder")
    js("home()")
    click(".editQuick")
    page.locator(".custom select").first.select_option("4")
    page.locator(".custom select").nth(2).select_option("4")
    page.reload()
    assert js("db.quick.join()") == "2,1,4,3"
    click(".quick button:nth-child(3)")
    assert "Tabuadas" in page.inner_text("h1")
    for i, target in enumerate([35, 7, 5]):
        js(f"beadLab({i})")
        assert page.locator("#guide .stepNav button").count()==2
        click("#nextBead")
        run(5000)
        assert js("$('guide').step===1")
        click("#prevBead")
        for _ in range(js("$('guide').frames.length-1")):
            click("#nextBead")
        assert js("Number(digits.join(''))") == target
        click("#nextBead")
        assert js("digits.join('')==='00'")
    js("db.practice={[day()]:[900000,0,0,0,0]}; calendarPage(0,true)")
    assert page.locator(".heat .heat3.selected").count() == 1
    assert "15:00" in page.inner_text("#detailDay")
    click(".pair button")
    assert page.locator(".heat button").count() == 84
    js("series(-26,2,{level:2,exposure:2000});session.qs[0].ans='01234567'")
    for j in range(5):
        click("#memory button")
        assert page.locator("#prompt .numberGrid b").count() == 8
        run(1000)
        assert page.is_hidden("#answer")
        run(1100)
        assert page.is_visible("#answer")
        assert page.locator("#prompt .numberGrid").count() == 0
        answer(j != 1)
        assert page.locator("#feedback .numberGrid b").count() == 8
        click("#next")
    assert "4 de 5" in page.inner_text("main")
    assert js("validBackup(backupText()).errors[0].snapshot")
    assert js("""()=>{
       for(const bad of [{folders:['<bad>']},{quick:[0,0,2,3]},{quick:[0,1,2,99]},
                         {paces:{pair:[[day(),-1,1]]}},{saved:[{...db.saved[0],folder:'missing'}]}]){
         const data=JSON.parse(backupText()); Object.assign(data.data,bad);
         try{validBackup(JSON.stringify(data));return false}catch{}
       } return true
    }""")
    js("db.big=true;applyVisual();db.folders=['A'.repeat(28)]")
    for width in (320, 360, 400, 768, 1280):
        page.set_viewport_size({"width": width, "height": 700})
        for view in ("home()", "studyPage()", "beadLab()", "calendarPage(0,true)", "progress()",
                     "notebook()", "snapshotPage()", "factorPage()", "favoritesPage(1)",
                     "studyLesson(2,8)", "customizePage()", "pacePage()", "startFactors(8)"):
            js(view)
            assert js("document.documentElement.scrollWidth<=innerWidth"), (view,width)
            assert js("Array.from(document.querySelectorAll('button')).every(b=>b.scrollWidth<=b.clientWidth+2)"), (view, width)
    assert not errors, errors
    print("4.8 OK · 392 factorizations, mixed drills, review, memory, folders, shortcut swaps, soroban and charts")
