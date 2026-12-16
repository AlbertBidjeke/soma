"""Play a complete five-question offline session using real audio timing."""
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
    page.goto("https://soma.invalid/")
    page.set_default_timeout(3000)
    js=page.evaluate
    page.context.set_offline(True)
    js("listenPage()")
    page.get_by_text("Começar só com áudio",exact=False).click()
    page.wait_for_function("speaking.length===4")
    page.wait_for_timeout(1000)
    page.get_by_text("Pausar",exact=False).click()
    assert js("speaking.length===0")
    page.get_by_text("Retomar",exact=False).click()
    page.wait_for_selector("h1:text('Treino de ouvido')",timeout=80000)
    assert js("dailyTime(day())>=25000 && totals()[1]===0")
    assert not errors,errors
    print("5 spoken questions and solutions, pause and resume, without score",page.inner_text('main'))
