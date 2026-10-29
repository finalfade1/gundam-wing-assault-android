#!/usr/bin/env python3
"""Real Chromium WebView-like smoke; not Android phone or Director runtime."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
assets=ROOT/'android_studio/app/src/main/assets'
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(assets)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/index.html'
with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--allow-file-access-from-files'])
  try:
    page=browser.new_page(viewport={'width':360,'height':780}, device_scale_factor=2,has_touch=True,is_mobile=True)
    errors=[]
    page.on('pageerror',lambda ex:errors.append(str(ex)))
    try:
      page.goto(url,wait_until='load',timeout=30000)
    except Exception as err:
      if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(err):
        print(json.dumps({'checkpoint':171,'status':'BLOCKED_BY_SANDBOX_POLICY','browser_test_executed':False,'reason':'navigation to local assets denied; no browser parity claim'}))
        raise SystemExit(3)
      raise
    page.wait_for_timeout(500)
    print('error_count',len(errors),'first',errors[:2])
    assert not errors,errors[:2]
    assert page.locator('#cp171Canvas').count()==1
    r=page.evaluate('''() => {let g=window.CP86_UI.model;
      for(const d of [35,36,37,38]){
        if(g.turn!==1)g.manualResume(1);
        if(g.select(93).status!=='SOURCE_STATE_UPDATE')throw Error('select');
        if(g.move(d).status!=='SOURCE_STATE_UPDATE')throw Error('move');
        for(let i=0;i<100&&g.motion;i++)g.tick();
      }
      return {collision:g.encounter,armor:g.armor};}''')
    assert r['collision']['player']==93 and r['collision']['bot']==99
    page.locator('#cp170Open').click()
    page.wait_for_timeout(100)
    assert page.locator('#cp171Buttons button').count()==3
    page.locator('#cp170Random').select_option('2')
    page.locator('#cp171Buttons button').filter(has_text='LASER').click()
    page.wait_for_timeout(50)
    assert page.locator('#cp171Buttons button').count()==2
    page.locator('#cp171Buttons button').filter(has_text='ATTACK').click()
    assert page.locator('#cp171Commit').is_visible()
    snap=page.evaluate('''() => ({phase: window.CP171_SOURCE_TOUCH.controller.phase(),trace:window.CP171_SOURCE_TOUCH.controller.history,
          before:window.CP86_UI.model.armor[8]})''')
    assert snap['phase']=='RESOLVED' and len(snap['trace'])==2
    page.locator('#cp171Commit').click()
    after=page.evaluate('window.CP86_UI.model.armor[8]')
    assert after==snap['before']-2,(snap,after)
    assert not errors,errors
    # Rotation/fold style CSS resize, gameplay state and audio singleton unchanged.
    audio=page.evaluate('Boolean(window.SourceAudio90_UI?.bank)')
    assert audio
    page.set_viewport_size({'width':850,'height':540})
    page.wait_for_timeout(50)
    assert page.evaluate('window.CP86_UI.model.armor[8]')==after
    print(json.dumps({'checkpoint':171,'status':'PASS','webview_like_chromium':True,'device_validated':False,'combat_damage_once':True,'source_touch_events':len(snap['trace']),'script_errors':errors}))
  finally:browser.close();server.shutdown()
