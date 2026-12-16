"""Check arithmetic, examples, mixed study and reviews in the signed offline update."""
import gzip
import operator
from pathlib import Path
import re
import shutil

from playwright.sync_api import sync_playwright


def solution(text):
    values = list(map(int, re.findall(r"\d+", text)))
    if text.endswith("³"):
        return values[0] ** 3
    if text.startswith("?³"):
        return round(values[0] ** (1/3))
    if "√" in text:
        from math import isqrt
        v = values[0]
        if text.startswith("Parte inteira"):
            return isqrt(v)
        if text.startswith("Inteiro mais"):
            return (isqrt(4*v)+1)//2
        return isqrt(100*v) % 10
    if text.endswith("²"):
        return values[0] ** 2
    if text.startswith("Saltos iguais"):
        a, b, c = values
        assert b-a == c-b
        return c+b-a
    if text.startswith("Dois saltos"):
        a, b, c, d, e = values
        assert b-a == d-c and c-b == e-d
        return e+b-a
    if text.startswith("Os saltos aumentam"):
        a, b, c, d = values
        assert d-2*c+b == c-2*b+a
        return d + (d-c) + (d-2*c+b)
    if text.startswith("(?"):
        a, b, c = values
        return c/b-a
    if text.endswith("+ ?"):
        a, b, c = values
        return a+b-c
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
    assert page.locator(".subjects button").count() == 13
    page.tap(".subjects [data-topic=\"4\"]")
    page.tap(".techniques button:nth-child(2)")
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
                assert 3 <= len(example["steps"]) <= 5
                if "partial" in example:
                    assert example["partial"][-1] == example["ans"]
                    assert all(example["ans"].endswith(v) for v in example["partial"])
                if example.get("frames"):
                    assert int(example["ans"]) == example["frames"][-1]
                if "lines" in example:
                    a, b, c, d = example["lines"]
                    assert (a*10+b)*(c*10+d) == int(example["ans"])
            js(f"practiceTechnique({i},{j},0)")
            complete()
    assert js("Object.keys(validBackup(backupText()).studied).length===56")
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
    page.tap("#libraryList .mix")
    complete()
    assert js("session.qs.every(q=>q.topic==='Prática mista')")
    assert not errors, errors
    print("56 study techniques · 16,856 examples verified · offline drills and 1/3/7-day reviews OK")
