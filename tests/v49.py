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
    js("hub()")
    ids=js("Array.from(document.querySelectorAll('#catalog button'),b=>+b.dataset.n)")
    assert len(set(ids))==len(ids)==46
    assert not set(ids).intersection([1,5,6,8,9,11,12,13,16,19,24,25,30,38,40,41,42,44,45,47,50,51,54,57,58,62,63])
    assert page.locator(".filters button").all_text_contents()==["Tudo","Cálculo","Mente","Rotina"]
    for group,count in enumerate([46,24,12,10]):
        js(f"filterModes({group})")
        assert page.locator("#catalog button:visible").count()==count
    js("filterModes(0)")
    for key in ["ajustes","estudar","30","backup","aparencia","estatisticas","lembretes","modo foco"]:
        page.fill("#find",key)
        assert page.is_visible("#emptyModes")
    page.fill("#find","tabuada 8")
    assert page.locator("#catalog button:visible").count()==1
    js("document.querySelector('#catalog [data-n=\"64\"]').click()")
    assert js("session.focusPair && session.qs.length===10")
    js("document.querySelector('main .ghost').click()")
    assert page.input_value("#find")=="tabuada 8"
    js("document.getElementById('clearFind').click();filterModes(2);window.scrollTo(0,250)")
    pos=js("scrollY")
    js("document.querySelector('[data-n=\"34\"]').click();document.querySelector('main .ghost').click()")
    assert js("scrollY")==pos and page.locator("#catalog button:visible").count()==12
    for n in ids:
        js(f"hub();document.querySelector('[data-n=\"{n}\"]').click()")
        assert not page.locator("#catalog").count(),n
        assert not page.locator("#preferences, .lesson, .library, .reportTitle").count(),n
    js("home();db.deck=[{...generate(0),step:0,due:day()}];hub()")
    assert "Revisão de hoje" in page.inner_text(".practiceNow")
    for width in [320,360,390,768,1024,1280]:
        page.set_viewport_size({"width":width,"height":700})
        assert js("document.documentElement.scrollWidth<=innerWidth")
        assert js("Array.from(document.querySelectorAll('#catalog button')).every(b=>b.offsetHeight>=44&&b.scrollWidth<=b.clientWidth+1)")
    assert not errors,errors
    print("46 practice entries, filters, settings separation, search and return navigation OK")
