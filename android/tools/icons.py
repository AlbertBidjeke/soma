"""Render the application's runner SVG at web and Android launcher sizes."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[2]
template = (root / "index.html").read_text().split('<template id="runner"')[1]
svg = template[template.index("<svg"):template.index("</svg")] + "</svg>"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    for size, box, filename in [
        (192, 1024, "icon-192.png"),
        (512, 1024, "icon-512.png"),
        (192, 1024, "android/res/mipmap-xxxhdpi/ic_launcher.png"),
        (432, 1690, "android/res/drawable-xxxhdpi/runner.png"),
    ]:
        page = browser.new_page(viewport={"width": size, "height": size})
        page.set_content('<style>body{margin:0}svg{width:100%;height:100%}</style>'+svg)
        page.evaluate("""box=>{
          const art = document.querySelector('svg');
          art.setAttribute('viewBox', [512-box/2,512-box/2,box,box].join(' '));
          art.querySelector('.badgeArt').removeAttribute('display');
          if(box===1024) document.body.style.background='#95d438';
        }""", box)
        page.screenshot(path=root/filename, omit_background=True)
        page.close()
    browser.close()
