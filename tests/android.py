"""Exercise the actual bundled document in a mobile browser, fully offline."""
import gzip
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

html = gzip.decompress(Path("android/channel.soma").read_bytes()[11:-384]).decode()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 320, "height": 680}, user_agent="SomaAndroid/1")
    page.route("https://soma.invalid/", lambda route: route.fulfill(content_type="text/html", body=html))
    page.goto("https://soma.invalid/")
    page.context.set_offline(True)
    page.set_default_timeout(2500)
    signals = []

    def alert(dialog):
        signals.append(dialog.message)
        dialog.accept()

    page.on("dialog", alert)
    page.click("#updates")
    assert signals == ["soma:updates"]
    assert page.evaluate("document.documentElement.scrollWidth") <= 320
    page.click(".personal")
    for j in range(3):
        page.fill("#num", "0")
        page.click("form .cta")
        page.click("#next")
    page.click("#inicio")
    assert "0 de 3" in page.inner_text(".personal")
    page.reload()
    assert "0 de 3" in page.inner_text(".personal")
    print("Verified offline Android document, menu and personal tip.")
