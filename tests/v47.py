"""Exercise the signed offline content with touch controls and a simulated clock."""
import gzip
from pathlib import Path
import re
import shutil

from playwright.sync_api import sync_playwright


def check_balance(case):
    balance = case["total"]
    for j, q in enumerate(case["qs"]):
        start, *values = map(int, re.findall(r"\d+", q["text"]))
        assert start == q["cash"] == balance
        if j == 0:
            balance -= start * values[0] // 100
        elif j == 1:
            discount, price = values
            balance -= price * (100 - discount) // 100
        elif j == 2:
            balance -= values[0] // values[1]
        elif j == 3:
            balance -= values[0] * values[1]
        else:
            balance += values[0]
        assert balance >= 0 and str(balance) == q["ans"]
    assert balance == case["balance"]


html = gzip.decompress(Path("android/channel.soma").read_bytes()[11:-384]).decode()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 320, "height": 680}, has_touch=True,
                            user_agent="SomaAndroid/2 SomaHaptics")
    errors = []
    page.on("pageerror", lambda e: errors.append(e))
    page.route("https://soma.invalid/", lambda route: route.fulfill(content_type="text/html", body=html))
    page.set_default_timeout(3000)
    page.clock.install(time="2026-01-01T10:00:00Z")
    page.goto("https://soma.invalid/")
    page.context.set_offline(True)
    page.clock.pause_at("2026-01-01T10:00:10Z")
    js, run = page.evaluate, page.clock.run_for

    def click(selector):
        page.locator(selector).first.evaluate("e=>e.click()")

    def answer(ok=True):
        js("$('num').value=" + ("session.qs[session.pos].ans" if ok else "'99999999'") + ";check()")

    assert js("document.querySelector('.dailyRing').ariaValueNow") == "0"
    click(".hero .cta")
    answer()
    js("home()")
    assert js("document.querySelector('.dailyRing').ariaValueNow") == "1"
    click(".hero .cta")
    assert js("session.offset===1 && session.qs[0].i===1")
    js("db.adaptive.done=10; home()")
    assert page.inner_text(".hero .cta").startswith("Ver progresso")
    for n in (49, 50, 51, 52, 54, 55):
        js(f"hub();$('find').value='{n}';filterModes()")
        assert page.locator("#catalog button:visible").count() == 1
        click("#catalog button:visible")
        assert js("document.documentElement.scrollWidth<=320")
        if n == 50:
            assert page.inner_text("#playSteps") == "Pausar"
    run(8000)
    assert page.locator(".hero").count() == 1

    js("studyLesson(12,1)")
    click(".star")
    click(".drill .cta")
    exact = js("session.qs[0]")
    answer(False)
    click(".star")
    assert js("validBackup(backupText()).stars[0]") == "12-1"
    assert js("db.saved[0]") == exact
    page.reload()
    click(".homeTools button")
    click(".shelf button")
    assert page.inner_text("h1") == "Três dígitos"
    assert page.locator(".star[aria-pressed=true]").count() == 1
    js("favoritesPage(1)")
    click(".shelf button")
    assert js("session.mode===-24 && session.qs[0].text") == exact["text"]
    answer()
    assert js("db.errors.length===0&&db.techLog['12-1'].length===1")
    click("#next")
    js("startShortcuts()")
    click(".star")
    js("replay(0)")
    assert js("db.saved[0].picks.join()===session.qs[0].picks.join()")
    click(".pickList button")
    assert js("session.lock")
    js("favoritesPage(1)")
    click(".shelf .star")
    assert js("db.saved.length===1")
    assert js("""()=>{
        for(const bad of [{stars:['99-0']},{saved:[{ans:'x'}]},{stars:['1-1','1-1']}]){
          const data=JSON.parse(backupText()); Object.assign(data.data,bad);
          try{validBackup(JSON.stringify(data));return false}catch{}
        } return true
    }""")
    js("""db.studied=Object.fromEntries([2,4,5].map((score,j)=>['0-'+j,
       {level:1, score, due:day(j===1?-1:0), interval:0, avg:2}]));techMap()""")
    assert page.locator(".tile").count() == 52
    for i in (1, 2, 3):
        assert page.locator(f".tile.state{i}").count() == 1
    click(".tile.state1")
    click(".mapRow section:not([hidden]) button")
    click("#playSteps")
    run(3100)
    click("#playSteps")
    progress = page.inner_text("#walk small")
    assert progress.startswith("2 de")
    run(10000)
    assert page.inner_text("#walk small") == progress
    click("#playSteps")
    run(20000)
    assert page.inner_text("#playSteps") == "Animar"
    for op in range(4):
        for example in js(f"Array.from({{length:100}},()=>blockExample({op}))"):
            left, symbol, right = example["text"].split()
            a, b = int(left), int(right)
            assert [a+b, a-b, a*b, a/b][op] == int(example["ans"])
        js(f"blockPage({op})")
        click("#playSteps")
        run(16000)
        assert page.inner_text(".blockTotal").endswith("= " + js("$('walk').example.ans"))
        click(".moreExample")
        assert page.inner_text("#walk small").startswith("1 de")
    for sample in js("""scenarios.flatMap((_,j)=>[1000,2000,3000,5000].flatMap(
        n=>Array.from({length:30},()=>budgetSeries(j,n))))"""):
        check_balance(sample)
    js("home()")
    click(".homeTools button:last-child")
    click(".simulation .mix")
    click(".star")
    for j in range(5):
        assert js("session.qs[session.pos].cash") == (1000 if j == 0 else last)
        last = int(js("session.qs[session.pos].ans"))
        answer(j > 0)
        click("#next")
    assert f"R$ {last} restantes" in page.inner_text("main")
    assert js("validBackup(backupText()).saved[0].cash===1000")
    js("replay()")
    assert js("session.qs.length===2 && session.qs[0].cash===1000")
    js("db.big=true;applyVisual()")
    for width in (320, 360, 390, 768, 1280):
        page.set_viewport_size({"width": width, "height": 700})
        for view in ("home()", "studyPage()", "techMap()", "progress()", "blockPage(3)",
                     "budgetPage()", "runBudget(1,5000)", "favoritesPage(1)", "replay()"):
            js(view)
            assert js("document.documentElement.scrollWidth<=innerWidth"), (view, width)
            assert js("Array.from(document.querySelectorAll('button')).every(b=>b.scrollWidth<=b.clientWidth+2)"), (view, width)
    assert not errors, errors
    print("4.7 OK · offline favorites, 52 tiles, 400 block examples, 1,800 budget entries, daily ring")
