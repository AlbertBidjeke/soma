"""Check the signed update, small-screen navigation, themes and personal insights."""
import gzip
import shutil
from pathlib import Path

from playwright.sync_api import sync_playwright

html = gzip.decompress(Path("android/channel.soma").read_bytes()[11:-384]).decode()
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 320, "height": 680},
                            user_agent="SomaAndroid/2 SomaHaptics", has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(e))
    page.route("https://soma.invalid/", lambda route: route.fulfill(content_type="text/html", body=html))
    page.set_default_timeout(3000)
    page.goto("https://soma.invalid/")
    page.context.set_offline(True)
    js, tap = page.evaluate, page.tap
    assert page.locator(".overview svg").count() == 3
    assert page.locator(".quick svg").count() == 4
    tap(".overview button:first-child")
    assert page.inner_text("h1") == "Conquistas"
    tap("main .ghost")
    tap(".overview button:nth-child(2)")
    assert page.locator(".domain").count() == 5
    assert page.locator(".domain strong").first.inner_text() == "0/5"
    js("db.recent=[[1,1,1,0,1],[1],[1,1,1,1,1],[1,0,0,0,1],[]];masteryPage()")
    assert page.locator(".domain strong").all_text_contents() == ["80%", "1/5", "100%", "40%", "0/5"]
    tap(".domain")
    assert js("session.mode===0")
    tap("#inicio")
    tap(".overview button:last-child")
    assert page.locator(".progressLinks svg").count() == 12
    tap(".progressLinks button:first-child")
    tap("main .ghost")
    assert "Estatísticas" in page.inner_text("h1")
    tap("#treinos")
    page.fill("#find", "infinito")
    assert page.locator("#catalog button:visible").count() == 1
    tap("#catalog button:visible")
    tap("main .ghost")
    assert page.input_value("#find") == "infinito"
    page.fill("#find", "30")
    assert page.is_visible("#emptyModes")
    tap("#settings")
    tap("#preferences button:first-child")
    tap(".swatches button:nth-child(3)")
    tap(".switch input")
    tap(".switch:last-of-type input")
    assert js("db.big&&db.plain&&db.theme===2&&validBackup(backupText()).theme===2")
    assert page.is_hidden("#preview svg")
    page.reload()
    assert js("document.body.classList.contains('large')&&db.theme===2")
    tap(".quick button:nth-child(4)")
    page.select_option("#miniLevel", "2")
    tap("main .cta")
    assert js("document.querySelector('#answer .cta').getBoundingClientRect().bottom<innerHeight")
    assert page.is_disabled("#answer .cta")
    count = int(js("session.qs[0].ans"))
    tap(f".countPad button:nth-child({count})")
    tap("#answer .cta")
    assert page.locator(".search .match").count() == count
    assert js("session.score===1")
    tap("#inicio")
    tap(".quick button:nth-child(2)")
    tap("main .cta")
    assert page.locator(".receipt .line").count() == 2
    page.fill("#num", "99999")
    tap("#answer .cta")
    assert js("validBackup(backupText()).errors.at(-1).receipt.length===2")
    tap("#inicio")
    tap(".quick button:nth-child(3)")
    tap("main .cta")
    assert "Arredonde" in page.inner_text(".hint")
    js("beginEndless(0);document.getElementById('num').value=session.qs[0].ans;check()")
    assert "+10 XP" in page.inner_text("#liveScore")
    tap("main .ghost")
    assert "1 de 1" in page.inner_text("main")
    tap("#treinos")
    tap(".filters button:last-child")
    tap("#settings")
    tap("#preferences button:first-child")
    tap(".prefs .ghost")
    assert js("!db.theme&&!db.big&&!db.plain")
    for width in (320, 360, 390, 761, 820, 1024, 1280):
        page.set_viewport_size({"width": width, "height": 740})
        for view in ("home()", "hub()", "visualPage()", "masteryPage()", "progress()",
                     "series(-18,3,{level:2})", "series(-15,4,{level:2})", "rankPage()"):
            js(view)
            assert js("document.documentElement.scrollWidth<=innerWidth"), (width, view)
    assert not errors, errors
    print("Soma 4.3 · navigation, icons, mastery, preferences and mobile exercises OK")
