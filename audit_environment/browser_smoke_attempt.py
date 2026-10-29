import pathlib,sys,json,threading,http.server
from playwright.sync_api import sync_playwright
folder=pathlib.Path(__file__).resolve().parents[1]/'android_studio/app/src/main/assets'
handler=lambda *args,**kwargs:http.server.SimpleHTTPRequestHandler(*args,directory=str(folder),**kwargs)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
uri=f'http://127.0.0.1:{server.server_port}/game_cp190.html'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--disable-gpu','--allow-file-access-from-files','--no-sandbox'])
 page=browser.new_page(viewport={'width':1260,'height':800})
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(uri,wait_until='load',timeout=30000)
 page.wait_for_timeout(1250)
 page.screenshot(path='/mnt/data/cp190/preview_before.png',full_page=True)
 print('Page title',page.title(),'errors',errors[:4]);assert not errors,errors
 print('Start disabled?',page.locator('#startGame').is_disabled()); assert page.locator('#startGame').is_disabled()
 page.locator('#researchConsent').check();page.locator('#startGame').click();page.wait_for_timeout(1300)
 state=page.evaluate('window.GundamSourceGameCP190_UI.state()')
 print('After start',json.dumps({k:state.get(k) for k in ['frame','mode','turn','selected','halted']}) if state else None)
 print('Runtime errors',errors[:4]); assert not errors,errors
 assert state['frame']==89 and state['mode']=='GRID'
 page.screenshot(path='/mnt/data/cp190/preview_game.png',full_page=True)
 # Use actual canvas hit-box; confirm source input dispatch and selected legal hexes.
 board=page.locator('#stage');box=board.bounding_box()
 u=next(u for u in state['units'] if u['slot']==93)
 page.mouse.click(box['x']+u['x']*box['width']/432,box['y']+u['y']*box['height']/330)
 page.wait_for_timeout(150)
 now=page.evaluate('window.GundamSourceGameCP190_UI.state()');print('Selected',now['selected'],'legal count',len(now['legal']));assert now['selected']==93
 assert now['legal']
 print('PASS CP190 headless browser load, consent, source gameplay startup, canvas sprite selection')
 browser.close()
server.shutdown()
