"""Real HTTP smoke test. --database creates two synthetic accounts and test runs.
Use on a course-approved deployment; no secrets or test passwords are printed.
No database is created or modified by schema tools. Test data remains as evidence.
"""
import argparse, collections, http.cookiejar, json, secrets, urllib.request, urllib.error, urllib.parse
p=argparse.ArgumentParser();p.add_argument('url');p.add_argument('--database',action='store_true');args=p.parse_args();base=args.url.rstrip('/')+'/'
class Client:
    def __init__(self):
        self.opener=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()));self.token=''
    def call(self,action,body=None,expected=200,**query):
        url=base+'api/index.php?'+urllib.parse.urlencode({'action':action,**query});headers={'Accept':'application/json'}
        if body is not None: headers.update({'Content-Type':'application/json','X-CSRF-Token':self.token})
        req=urllib.request.Request(url,data=None if body is None else json.dumps(body).encode(),headers=headers)
        try:
            with self.opener.open(req,timeout=20) as r: status=r.status;raw=r.read()
        except urllib.error.HTTPError as e: status=e.code;raw=e.read()
        try: j=json.loads(raw)
        except ValueError: raise AssertionError(f'{action}: non-JSON HTTP {status}')
        assert status==expected,(action,status,j.get('error','unexpected response'))
        assert j.get('ok')==(status<400),(action,j)
        return j
    def refresh(self):self.token=self.call('token')['token'];assert len(self.token)>=32

a=Client();a.call('register',{'username':'testuser','password':'testpassword'},403);a.refresh();a.call('state',expected=401);a.call('scores',expected=503,simulate=1);print('PASS actual HTTP: CSRF rejection, token, guest authorization, simulated outage')
if not args.database:
    print('Database-backed tests skipped. Use --database on a configured MySQL deployment.');raise SystemExit
print(a.call('health')['message'])
name='sg_test_'+secrets.token_hex(5);password=secrets.token_urlsafe(18);a.call('register',{'username':name,'password':password});a.call('state');a.call('logout',{});a.refresh();a.call('login',{'username':name,'password':'wrongpassword123'},401);a.call('login',{'username':name,'password':password});a.call('state');print('PASS database registration, logout, wrong-password rejection, login')
b=Client();b.refresh();name2='sg_test_'+secrets.token_hex(5);pw2=secrets.token_urlsafe(18);b.call('register',{'username':name2,'password':pw2});a.call('register',{'username':name,'password':password},409)
a.call('preferences',{'palette':'night','accent':'ice','scene':'aurora','motion':'reduce','audio_allowed':0});assert a.call('state')['profile']['palette']=='night';print('PASS duplicate username rejection and saved preferences')
def solve(board,n):
    goal=tuple(list(range(1,n*n))+[0]);start=tuple(board);queue=collections.deque([(start,[])]);seen={start}
    while queue:
        board,path=queue.popleft()
        if board==goal:return path
        if len(path)>=6:continue
        z=board.index(0)
        for i in [z-1,z+1,z-n,z+n]:
            if not (0<=i<len(board) and abs(i//n-z//n)+abs(i%n-z%n)==1):continue
            c=list(board);c[z],c[i]=c[i],c[z];c=tuple(c)
            if c not in seen:seen.add(c);queue.append((c,path+[i]))
    raise AssertionError('Easy snow board not solved within six legal moves')
def start(c):return c.call('start',{'size':4,'mode':'snow','difficulty':'easy','key':secrets.token_hex(12),'branch':None})['run']
def move(c,r,i,expected=200):return c.call('move',{'id':r['id'],'revision':r['revision'],'index':i},expected)
for _ in range(3):
    r=start(a);b.call('run',expected=404,id=r['id']);z=r['board'].index(0);illegal=next(i for i in range(16) if abs(i//4-z//4)+abs(i%4-z%4)!=1);move(a,r,illegal,422);assert a.call('run',id=r['id'])['run']['revision']==r['revision']
    path=solve(r['board'],4)
    for i in path:
        old=r;r=move(a,r,i)['run'];move(a,old,i,409)
    assert r['status']=='complete'
state=a.call('state');assert state['recommendation']['sample']==3;assert int(state['profile']['magic'])==9;assert any(g['gift']=='First delivery' for g in state['gifts']);rec=state['recommendation'];r=start(a);a.call('abandon',{'id':r['id'],'revision':r['revision']});assert a.call('state')['recommendation']==rec
rank=a.call('scores',size=4,mode='snow',difficulty='easy',assisted=0);assert isinstance(rank['scores'],list);print('PASS three eligible wins, rewards, stale and illegal move rejection, unauthorized read, abandonment exclusion and leaderboard read')
a.call('share',{'gift':'First delivery'});assert any(g['username']==name for g in b.call('state')['shared']);a.call('friend',{'username':name2});b.call('friend',{'username':name});r=start(a);bid=b.call('state')['uid'];r=a.call('invite',{'id':r['id'],'revision':r['revision'],'friend':bid})['run'];path=solve(r['board'],4);move(b,r,path[0],409);r=move(a,r,path[0])['run'];assert b.call('run',id=r['id'])['run']['revision']==r['revision'];
if r['status']=='active':
    r=move(b,r,path[1])['run'];assert a.call('run',id=r['id'])['run']['revision']==r['revision']
print('PASS gift sharing, accepted friendship, shared board, turn ownership and cross-client revision readback')
print('Synthetic accounts created:',name,name2,'(passwords intentionally not printed). Verify rows in assigned MySQL CLI.')
