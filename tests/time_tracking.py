"""Exercise tracking on the exact signed mobile page, without network access."""
import gzip
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

html = gzip.decompress(Path("android/channel.soma").read_bytes()[11:-384]).decode()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 320, "height": 700},
                            user_agent="SomaAndroid/1", timezone_id="UTC")
    page.set_default_timeout(2500)
    page.route("https://soma.invalid/", lambda r: r.fulfill(content_type="text/html", body=html))
    page.clock.install(time="2026-02-02T23:59:50Z")
    page.goto("https://soma.invalid/")
    page.clock.pause_at("2026-02-02T23:59:58Z")
    run = page.clock.run_for
    js = page.evaluate
    click = lambda selector: page.locator(selector).first.evaluate("e=>e.click()")
    click(".card")
    run(3000)
    assert js("[dailyTime(day(1)),dailyTime(day())]") == [2000,1000]
    click(".clockbar button")
    run(10000)
    assert js("clock.paused && clock.ms===3000")
    click("#paused button")
    run(1000)
    js("document.dispatchEvent(new Event('visibilitychange'))")  # visible
    assert not js("clock.paused")
    js("""Object.defineProperty(document,'hidden',{configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'))""")
    run(32000)
    assert js("clock.paused && clock.ms===4000")
    js("delete document.hidden")
    click("#paused button")
    run(1000)
    js("document.getElementById('num').value=session.qs[0].ans")
    click("form .cta")
    run(8000)
    assert js("db.activeSpeed[0][0]===5 && session.activeMs===5000 && dailyTime(day())===3000")
    click("#next")
    run(2000)
    assert page.inner_text("#elapsed") == "00:07"
    assert page.inner_text("#lap") == "00:02"
    click("#inicio")
    page.locator(".card").nth(2).evaluate("e=>e.click()")
    run(2000)
    assert js("dailyTime(day())===5000")
    click("#memory button")
    run(500)
    click(".clockbar button")
    run(6000)
    click("#paused button")
    assert page.is_hidden("#answer")
    run(3000)
    assert page.is_visible("#answer")
    click("#inicio")
    click(".studio")
    run(4000)
    click("#prog")
    page.select_option(".timereport select","10")
    assert js("document.documentElement.scrollWidth <= 320")
    page.reload()
    assert js("db.minutes===10 && dailyTime(day())===12500 && db.practice[day()][1]===4000")
    print("Time tracking OK")
