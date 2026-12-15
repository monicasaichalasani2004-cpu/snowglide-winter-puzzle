"""Local UI-only test: injected source and explicit simulated 503 API response; no database."""
from pathlib import Path
import os,re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}),args=['--no-sandbox']); page=b.new_page(viewport={'width':1440,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 import os,re
 html=(root/'index.html').read_text();html=re.sub(r'<link rel="stylesheet" href="assets/style.css[^"]*">',lambda _: '<style>'+ (root/'assets/style.css').read_text()+'</style>',html);html=re.sub(r'<script src="assets/(logic|app).js[^"]*" defer></script>','',html);page.set_content(html);page.evaluate("window.fetch=async()=>new Response(JSON.stringify({ok:false,error:'Test database unavailable'}),{status:503})");page.add_script_tag(content=(root/'assets/logic.js').read_text());page.add_script_tag(content=(root/'assets/app.js').read_text());page.wait_for_timeout(300)
 for w in [390,1440]:
  page.set_viewport_size({'width':w,'height':900})
  for n in [3,4,6,8,10]:
   page.select_option('#size',str(n));page.click('#start');page.wait_for_timeout(100);assert page.locator('.tile').count()==n*n-1;assert page.locator('.blank').count()==1;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(w,n);before=page.locator('#moves').inner_text();page.locator('.tile:not(.legal)').first.click();assert page.locator('#moves').inner_text()==before;page.locator('.tile.legal').first.focus();page.keyboard.press('Enter');assert page.locator('#moves').inner_text()=='1';page.click('#reset');assert page.locator('#moves').inner_text()=='0'
 print('PASS 10 viewport/board combinations, illegal move, keyboard move, reset, no page overflow')
 page.select_option('#size','4');page.click('#start');page.wait_for_timeout(200);page.click('#preview');assert 'Goal preview' in page.locator('#status').inner_text();page.wait_for_timeout(3200);assert 'Preview closed' in page.locator('#status').inner_text();page.click('#simulate');assert 'Visit-only' in page.locator('#score-status').inner_text();page.select_option('#palette','night');page.click('#prefs');assert page.locator('body').get_attribute('data-palette')=='night';page.emulate_media(reduced_motion='reduce');assert page.locator('.tile').first.evaluate('(e)=>getComputedStyle(e).transitionDuration')=='0s';print('PASS preview timeout, failure status, night theme, reduced motion');assert not errors,errors;print('PASS no uncaught browser errors');page.select_option('#palette','day');page.click('#prefs');b.close()
