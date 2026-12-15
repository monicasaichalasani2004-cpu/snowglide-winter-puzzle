"""Browser contract test with explicitly mocked PHP replies; NOT database evidence."""
import os,re
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="assets/style.css[^"]*">',lambda _: '<style>'+ (root/'assets/style.css').read_text()+'</style>',html)
html=re.sub(r'<script src="assets/(logic|app).js[^"]*" defer></script>','',html)
with sync_playwright() as p:
    b=p.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}),args=['--no-sandbox']); page=b.new_page(viewport={'width':320,'height':800}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(html)
    page.evaluate('''() => {
      window.testMode='offline'; window.loggedIn=false; window.authCalls=0;
      const profile={username:'synthetic_user',magic:0,story:'start',palette:'auto',accent:'pine',scene:'snow',motion:'system',audio_allowed:1};
      window.fetch=async (url,opt)=>{
        const action=new URL(url,'http://test.local/').searchParams.get('action');
        const reply=(status,obj)=>new Response(JSON.stringify({ok:status<400,...obj}),{status});
        if(action==='token')return reply(200,{token:'test-token'});
        if(action==='health')return window.testMode==='offline'?reply(503,{error:'Test: MySQL unavailable'}):reply(200,{message:'Test: connection healthy'});
        if(action==='state')return window.loggedIn?reply(200,{profile,uid:1,history:[],recommendation:{difficulty:'easy',sample:0,prediction:null},gifts:[],shared:[],friends:[],runs:[]}):reply(401,{error:'Sign in'});
        if(action==='register'||action==='login'){
          window.authCalls++; await new Promise(r=>setTimeout(r,150));
          if(window.testMode==='offline')return reply(503,{error:'Test: MySQL unavailable'});
          if(window.testMode==='duplicate')return reply(409,{error:'Username already registered.'});
          if(window.testMode==='wrong')return reply(401,{error:'Incorrect username or password.'});
          window.loggedIn=true;return reply(200,{profile});
        }
        return reply(200,{scores:[]});
      }
    }''')
    page.add_script_tag(content=(root/'assets/logic.js').read_text());page.add_script_tag(content=(root/'assets/app.js').read_text())
    page.wait_for_function("document.querySelector('#server-status').textContent.includes('MySQL unavailable')")
    page.fill('#username','synthetic_user');page.fill('#password','synthetic_password123');page.click('button[value=register]')
    page.wait_for_function("document.querySelector('#auth-message').textContent.includes('MySQL unavailable')")
    assert page.locator('#auth-message').get_attribute('data-error')=='true'
    page.evaluate("window.testMode='duplicate'");page.click('button[value=register]');page.wait_for_function("document.querySelector('#auth-message').textContent.includes('already registered')")
    page.evaluate("window.testMode='wrong'");page.click('button[value=login]');page.wait_for_function("document.querySelector('#auth-message').textContent.includes('Incorrect username')")
    page.evaluate("window.testMode='success'");page.click('button[value=register]');page.wait_for_function("document.querySelector('#auth-message').textContent.includes('Account created')")
    assert page.locator('#auth').is_hidden() and page.locator('#logout').is_visible()
    assert page.locator('#password').input_value()==''
    assert page.evaluate('window.authCalls')==4
    page.click('#check-server');page.wait_for_function("document.querySelector('#server-status').textContent.includes('healthy')")
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors,errors
    print('PASS mocked account UI: outage, duplicate username, wrong password, successful registration, health check, 320px layout, no uncaught errors')
    b.close()
