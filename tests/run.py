"""Plays level 1 with a bot, with and without upgrades, then checks the parts catalogue."""
import os, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
THREE = ROOT / 'node_modules/three/build/three.module.min.js'
OUT = ROOT / 'tests/out'
URL = 'http://localhost:8765'
errors = []


def open_page(browser, path, **options):
    page = browser.new_context(**options).new_page()
    page.on('pageerror', lambda e: errors.append(f'{path}: {e}'))
    # use the installed three.js so the tests do not depend on the CDN
    page.route('**/three.module.min.js', lambda r: r.fulfill(
        path=THREE, content_type='text/javascript', headers={'Access-Control-Allow-Origin': '*'}))
    page.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    page.goto(URL + path)
    return page


def level(browser):
    phone = dict(viewport={'width': 780, 'height': 370}, has_touch=True, is_mobile=True, device_scale_factor=3)
    page = open_page(browser, '/', **phone)
    page.wait_for_function('window.marrow && marrow.ready', timeout=90000)
    page.evaluate('marrow.stop()')
    ok = True
    for shop in (True, False):
        page.evaluate('marrow.play()')
        page.evaluate('src => (0, eval)(src)()', (ROOT / 'tests/bot.js').read_text())
        page.evaluate('v => { window.shop = v }', shop)
        result = ''
        for _ in range(110):
            result = page.evaluate('bot(9)')
            if result == 'win':
                break
        secs, deaths = page.evaluate('[marrow.G.secs | 0, deaths]')
        print(f"level, {'buying' if shop else 'no'} upgrades: {result}, {secs} s, {deaths} deaths")
        ok &= result == 'win'
    return ok


def catalogue(browser):
    page = open_page(browser, '/parts/', viewport={'width': 390, 'height': 900})
    page.wait_for_function('window.sheet', timeout=60000)
    page.wait_for_timeout(1500)
    page.screenshot(path=OUT / 'catalogue.png', full_page=True)
    width = page.evaluate('document.documentElement.scrollWidth')
    print(f'catalogue: {width} px wide on a 390 px phone')
    return width <= 390


if not THREE.exists():
    sys.exit('Run npm install first.')
OUT.mkdir(exist_ok=True)
server = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '-d', ROOT],
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    time.sleep(.6)
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'),
                                    args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        passed = all([level(browser), catalogue(browser)])
        browser.close()
finally:
    server.kill()
for e in errors:
    print('page error:', e)
sys.exit(0 if passed and not errors else 1)
