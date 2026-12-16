"""Check arithmetic, examples, mixed study and reviews in the signed offline update."""
import gzip
import operator
from pathlib import Path
import re
import shutil

from playwright.sync_api import sync_playwright


def solution(text):
    values = list(map(int, re.findall(r"\d+", text)))
    if text.startswith("Represente"):
        return values[0]
    if "/" in text:
        n, d, total = values
        return n * total / d
    if "%" in text:
        return values[0] * values[1] / 100
    return {"+": operator.add, "−": operator.sub, "×": operator.mul,
            "÷": operator.truediv}[text.split()[1]](*values)


html = gzip.decompress(Path("android/channel.soma").read_bytes()[11:-384]).decode()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 320, "height": 680}, has_touch=True,
                            user_agent="SomaAndroid/2 SomaHaptics")
    errors = []
    page.on("pageerror", lambda e: errors.append(e))
    page.route("https://soma.invalid/", lambda r: r.fulfill(content_type="text/html", body=html))
    page.goto("https://soma.invalid/")
    page.context.set_offline(True)
    page.set_default_timeout(3000)
    js = page.evaluate
    assert page.locator("#dock button").all_text_contents() == ["Início", "Treinos", "Estudar", "Progresso"]
    for j, selector in enumerate([".hero", "#catalog", ".subjects", ".reportTitle"], start=1):
        page.tap(f"#dock button:nth-child({j})")
        assert page.is_visible(selector)
        assert page.get_attribute(f"#dock button:nth-child({j})", "aria-current") == "page"
    page.tap("#estudar")
    assert page.locator("#dock button").count() == 4
    assert page.locator("#visual").count() == 0
    assert page.locator(".subjects button").count() == 7
    page.tap(".subjects button:nth-child(5)")
    page.tap(".filters button:last-child")
    for frame in [27, 37, 35]:
        assert js("Number(digits.join(''))") == frame
        page.tap(".revealStep")
    page.tap(".drill .cta")
    assert js("session.mode===-21&&session.lesson===4&&session.part===1")

    def complete(hits=5):
        for pos in range(5):
            q = js("session.qs[session.pos]")
            assert solution(q["text"]) == int(q["ans"])
            if q["i"] == 1:
                js("digits=session.qs[session.pos].ans.padStart(4,'0').split('').map(Number)")
            else:
                js("document.getElementById('num').value=" + (q["ans"] if pos < hits else "999999"))
            js("check();advance()")
        assert js("session.score") == hits

    complete()
    for i, n in enumerate(js("topics.map(t=>t[4].length)")):
        for j in range(n):
            js(f"studyLesson({i},{j})")
            assert js("document.documentElement.scrollWidth<=320")
            examples = js(f"""Array.from({{length:301}},(_,k)=>teachingExample({i},{j},k%3,k===0))""")
            for example in examples:
                assert solution(example["text"]) == int(example["ans"])
                assert len(example["steps"]) == 3
            js(f"practiceTechnique({i},{j},0)")
            complete()
    assert js("Object.keys(validBackup(backupText()).studied).length===16")
    assert js("db.studied['2-2'].due===day(-1)")
    for interval in [3, 7]:
        js("db.studied['2-2'].due=day();studyPage()")
        page.tap(".library .due")
        page.tap(".drill .cta")
        complete()
        assert js(f"db.studied['2-2'].due===day(-{interval})")
    js("practiceTechnique(2,2,0)")
    complete(3)
    assert js("db.studied['2-2'].due===day(-1)")
    page.reload()
    assert page.locator("#dock button").all_text_contents() == ["Início", "Treinos", "Estudar", "Progresso"]
    for j, selector in enumerate([".hero", "#catalog", ".subjects", ".reportTitle"], start=1):
        page.tap(f"#dock button:nth-child({j})")
        assert page.is_visible(selector)
        assert page.get_attribute(f"#dock button:nth-child({j})", "aria-current") == "page"
    page.tap("#estudar")
    page.tap(".mix")
    complete()
    assert js("session.qs.every(q=>q.topic==='Prática mista')")
    assert not errors, errors
    print("16 study techniques · 4,816 examples verified · offline drills and 1/3/7-day reviews OK")
