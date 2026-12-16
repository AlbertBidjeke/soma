"""Signed offline study activities, timed responses and adaptive recommendations."""
from fractions import Fraction
import gzip
import operator
from pathlib import Path
import shutil

from playwright.sync_api import sync_playwright


def calculate(expression):
    # The shortcut game uses two operations at most, evaluated left to right.
    words = expression.split()
    value = Fraction(words[0])
    ops = {"×": operator.mul, "÷": operator.truediv, "+": operator.add, "−": operator.sub}
    for op, operand in zip(words[1::2], words[2::2]):
        value = ops[op](value, int(operand))
    return value


html = gzip.decompress(Path("android/channel.soma").read_bytes()[11:-384]).decode()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 320, "height": 680}, has_touch=True,
                            user_agent="SomaAndroid/2 SomaHaptics")
    errors = []
    page.on("pageerror", lambda e: errors.append(e))
    page.route("https://soma.invalid/", lambda r: r.fulfill(content_type="text/html", body=html))
    page.set_default_timeout(3000)
    page.clock.install(time="2026-01-01T10:00:00Z")
    page.goto("https://soma.invalid/")
    page.context.set_offline(True)
    page.clock.pause_at("2026-01-01T10:00:10Z")
    js, run = page.evaluate, page.clock.run_for
    click = lambda sel: page.locator(sel).first.evaluate("b=>b.click()")

    for n in range(41,48):
        js(f"hub();document.getElementById('find').value='{n}';filterModes()")
        assert page.locator("#catalog button:visible").count() == 1
        click("#catalog button:visible")
        assert page.locator("#estudar.active").count() == 1
        assert js("document.documentElement.scrollWidth<=320")

    js("studyPage()")
    for j, size in enumerate([13, 7, 6, 4]):
        click(f".libraryTabs button:nth-child({j+1})")
        assert page.locator(".subjects button:visible").count() == size
    click(".practiceStrip button:nth-child(2)")
    js("document.getElementById('cardRange').value='1';startCards(3)")
    for j in range(5):
        run(500)
        if not j:
            js("pauseClock()")
            run(2000)
            js("resumeClock()")
        x = int(page.inner_text("#powerCard strong")[:-1])
        click("#powerCard")
        assert int(page.inner_text("#powerCard strong")) == x**3
        run(500)
        click("#rateCard .ghost" if j==0 else "#rateCard .cta")
    assert js("dailyTime(day())===2500&&totals()[1]===0")
    click("#missed button")
    assert "1 / 1" in page.inner_text("main")
    click("#powerCard")
    click("#rateCard .cta")

    questions = js("""shortcutRules.flatMap((rule,index)=>Array.from({length:60},(_,j)=>
       shortcutQuestion({level:j%3,rules:shortcutRules,pos:index})))""")
    for question in questions:
        matches = [calculate(value)==calculate(question['text']) for value in question['picks']]
        assert sum(matches)==1 and matches[int(question['ans'])-1], question
    js("startShortcuts()")
    for j in range(5):
        q=js("session.qs[session.pos]")
        if not j:
            first = q
        choice=int(q['ans']) if j else int(q['ans'])%3+1
        run(750)
        click(f".pickList button:nth-child({choice})")
        assert q["picks"][int(q["ans"])-1] in page.inner_text("#feedback")
        click("#next")
    assert js("session.score===4 && !db.activeSpeed && validBackup(backupText()).errors.length===1")
    assert js("suggestions()[0].key")==first["tech"]
    js("special(-2,[db.errors[0]])")
    click(f".pickList button:nth-child({first['ans']})")
    assert js("db.errors.length===0&&validBackup(backupText()).deck[0].picks.length===3")

    def finish_logic(score):
        for n in range(5):
            js("document.getElementById('num').value="+("session.qs[session.pos].ans" if n<score else "'999999'"))
            js("check();advance()")

    js("logicPage()")
    assert page.locator(".ladder button:enabled").count()==1
    js("logicRun(0)")
    finish_logic(3)
    assert js("db.logic[0]===3&&suggestions()[0].key==='7-0'")
    js("logicPage()")
    assert page.locator(".ladder button:enabled").count()==1
    for stage in range(9):
        js(f"logicRun({stage})")
        assert js("session.logicStage") == stage
        finish_logic(4)
    js("logicRun(0)")
    finish_logic(2)
    assert js("validBackup(backupText()).logic.every(n=>n===4)&&db.techLog['7-0'].length===10")
    js("db.techLog={};db.studied={'11-2':{score:5,level:1,due:day(),interval:1,avg:3}};coachPage()")
    assert "Primeiro decimal" in page.inner_text(".recommend")
    click(".recommend .ghost")
    assert js("session.lesson===11&&session.part===2&&session.level===1")
    js("db.big=true;applyVisual()")
    for width in [320,360,390,768,1280]:
        page.set_viewport_size({"width":width,"height":720})
        for view in ["powersPage()", "startShortcuts()", "coachPage()", "logicPage()", "studyPage()"]:
            js(view)
            assert js("document.documentElement.scrollWidth<=innerWidth"), (view,width)
    assert not errors,errors
    print("41–47 OK · cards, 600 unique-answer checks, nine stages, coach, backup and mobile UI")
