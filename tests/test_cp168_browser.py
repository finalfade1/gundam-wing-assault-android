"""Offline Chromium smoke for actual existing Android WebView HTML entrypoint.
Not a substitute for installing an APK on the user's Razr Fold.
"""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,functools
from playwright.sync_api import sync_playwright, Error as PlaywrightError
assets=Path(__file__).resolve().parents[1]/'android_studio/app/src/main/assets'
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(SimpleHTTPRequestHandler,directory=str(assets)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/index.html'
errors=[]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
 page=browser.new_page(viewport={'width':1050,'height':900})
 page.on('pageerror',lambda error:errors.append(str(error)))
 try:
  page.goto(url,wait_until='domcontentloaded',timeout=25000)
 except PlaywrightError as error:
  if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(error):
   print('SKIP CP168 browser: Chromium environment policy blocks all local/file URLs; no browser parity claim.')
   browser.close()
   server.shutdown()
   raise SystemExit(0)
  raise
 page.locator('#cp168Begin').click(timeout=10000)
 assert 'BATTLEINIT.new' in page.locator('#cp168Output').inner_text()
 page.select_option('#cp168Weapon','LASER')
 page.select_option('#cp168Roll','2')
 page.locator('#cp168Select').click()
 assert 'WeaponButtonScript.mouseDown' in page.locator('#cp168Output').inner_text()
 page.locator('#cp168AttackNew').click()
 page.select_option('#cp168Attack','ATTACK')
 page.locator('#cp168AttackClick').click()
 text=page.locator('#cp168Output').inner_text()
 assert '"winner": "gundam"' in text,text[:500]
 assert '"native_stage_effects_executed": false' in text
 assert 'Source handler phase: RESOLVED' in page.locator('#cp168State').inner_text()
 page.locator('#cp168Trace').click()
 assert '"phase": "RESOLVED"' in page.locator('#cp168Output').inner_text()
 assert not errors,errors[:5]
 print('PASS CP168 Chromium: actual offline HTML boots; select LASER vs SWORD, ATTACK, resolve original outcome, inspect trace. No JS page errors.')
 browser.close()
server.shutdown()
