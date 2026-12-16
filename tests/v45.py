"""Mobile study interactions. Optional argument points to the 4.4.1 signed channel."""
import gzip
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright


def bundle(path):
    return gzip.decompress(Path(path).read_bytes()[11:-384]).decode()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 320, "height": 680}, has_touch=True,
                            user_agent="SomaAndroid/2 SomaHaptics")
    errors = []
    page.on("pageerror", lambda e: errors.append(e))
    page.route("https://soma.invalid/", lambda route: route.fulfill(content_type="text/html", body=html))
    page.set_default_timeout(3000)
    js = page.evaluate
    if len(sys.argv) > 1:
        html = bundle(sys.argv[1])
        page.goto("https://soma.invalid/")
        js("""db.theme=2;db.big=true;practiceTechnique(2,2,1);
        for(let n=0;n<5;n++){
          document.getElementById('num').value=n?session.qs[n].ans:'0';check();advance();
        }""")
        old = js("backupText()")
        assert js("db.studied['2-2'].score===4&&db.errors.length===1")
    html = bundle("android/channel.soma")
    page.goto("https://soma.invalid/")
    page.context.set_offline(True)
    if len(sys.argv) > 1:
        assert old == js("backupText()")
        assert js("validBackup(backupText()).studied['2-2'].due===day(-1)")
        assert js("skillsPracticed().length===1&&topics[2][4][2][0]==='Vezes 25'")
    page.tap("#treinos")
    page.fill("#find", "40")
    page.tap("#catalog button:visible")
    assert page.inner_text("h1") == "Atalhos avançados"
    for count in [6, 7, 2]:
        assert page.locator('.lines circle[fill="var(--l)"]').count() == count
        page.tap(".revealStep")
    page.tap("#estudar")
    page.fill("#studyFind", "TRACHTENBERG")
    assert page.locator("#studyResults button").count() == 2
    page.tap("#studyResults button:last-child")
    for value in ["…4", "…64", "564"]:
        assert page.inner_text(".partial strong") == value
        page.tap(".revealStep")
    page.select_option("#practiceLevel", "2")
    page.tap(".moreExample")
    sample = js("document.getElementById('walk').example")
    assert len(sample["steps"]) == 5
    for j in range(4):
        page.tap(".revealStep")
    assert page.inner_text(".partial strong") == sample["ans"]
    page.tap(".drill .cta")
    assert js("session.qs[0].text") != sample["text"]
    page.tap("#estudar")
    page.fill("#studyFind", "logica")
    assert page.locator("#studyResults button").count() == 5
    page.tap("#studyResults button:nth-child(4)")
    page.tap(".drill .cta")
    assert js("session.qs[0].i===3")
    js("document.getElementById('num').value='0';check()")
    assert js("validBackup(backupText()).errors.at(-1).steps.length===3")
    js("special(-2,[db.errors.at(-1)])")
    js("document.getElementById('num').value=session.qs[0].ans;check()")
    assert js("validBackup(backupText()).deck.at(-1).i===3")
    for width in (320, 360, 412, 768, 1280):
        page.set_viewport_size({"width": width, "height": 740})
        js("db.big=true;applyVisual();studyPage()")
        assert js("document.documentElement.scrollWidth<=innerWidth")
        for topic, count in enumerate(js("topics.map(t=>t[4].length)")):
            for part in range(count):
                js(f"studyLesson({topic},{part})")
                assert js("document.documentElement.scrollWidth<=innerWidth"), (width, topic, part)
    assert not errors, errors
    print("Search, diagrams, alternate examples, error review and large type OK")
