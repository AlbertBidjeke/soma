"""Run from the project root with python tests/v3.py."""
import http.server
import shutil
import threading

from playwright.sync_api import sync_playwright


def exercise(page, correct):
    answer = page.evaluate("session.qs[session.pos].ans")
    page.fill("#num", answer if correct else "0")
    page.click("form .cta")
    page.click("#next")


def check_app(page):
    page.evaluate("""localStorage.setItem("somaV1",JSON.stringify({
        stats:[[4,6],[0,0],[0,0],[0,0],[0,0]],level:1,
        days:{[day()]:{daily:2,round:0,attempts:6,hits:4}},
        errors:[{i:1,text:"Represente 5",ans:"5",why:"Cinco"}]
    }))""")
    page.reload()
    assert page.inner_text(".xp") == "★ 40 XP"
    assert page.inner_text("aside b") == "2/10"
    page.click(".focus")
    page.locator(".rod").last.locator("button").first.click()
    page.click("form .cta")
    assert page.evaluate("db.errors.length===0 && db.skills[1].batch.length===0")
    page.click("#inicio")
    page.click(".studio")
    assert page.locator(".rod").count() == 6
    for expected in ["27", "37", "35"]:
        page.click("#demo")
        assert page.inner_text("#value") == expected
    page.click("#undo")
    assert page.inner_text("#value") == "37"
    page.click("#toggle")
    assert page.inner_text("#value") == "Valor oculto"
    page.select_option("select", "4")
    assert page.locator(".rod").count() == 4
    page.click("#inicio")
    page.click("aside .ghost")
    for box in page.locator("input").all():
        box.uncheck()
    page.click("#plan .cta")
    assert page.inner_text("#validation")
    page.check('input[value="0"]')
    page.select_option("#pick0", "2")
    page.select_option("#count", "10")
    page.click("#plan .cta")
    for j in range(10):
        assert "×" in page.inner_text("#prompt")
        assert page.evaluate("session.qs[session.pos].level") == (1 if j < 5 else 2)
        exercise(page, j < 4)
    page.reload()
    assert page.evaluate("db.skills.map(s=>s.level)") == [1] * 5
    assert page.evaluate("db.plan.op===2 && db.plan.list.join()==='0'")
    page.select_option("select", "2")
    page.locator(".card").nth(1).click()
    assert page.locator(".rod").count() == 6
    assert page.evaluate("document.documentElement.scrollWidth") <= 320
    page.click("form .cta")
    assert page.evaluate("db.skills[1].batch.length===0")
    page.evaluate(r"""() => {
        for(let level=0;level<3;level++)for(let k=0;k<100;k++){
            const q=sorobanQuestion(level,k%4)
            const [x,y,z]=q.text.match(/\d+/g).map(Number)
            if(+q.ans!==[x,x+y,x-y,x+y-z][k%4]||q.ans.length>q.rods)
                throw Error(q.text)
        }
    }""")


with http.server.ThreadingHTTPServer(("127.0.0.1", 0), http.server.SimpleHTTPRequestHandler) as server:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page(viewport={"width": 320, "height": 800})
        errors = []
        page.on("pageerror", lambda error: errors.append(error))
        page.set_default_timeout(3000)
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        check_app(page)
        assert not errors, errors
        print("Migração, soroban, personalização e adaptação OK")
