# Browser check of the running application (optional).
# Needs Python with Playwright: pip install playwright, then playwright install chromium
# Import database/cui_complaints.sql again before running, because the expected
# numbers are for the 8 sample complaints. Screenshots go to the temporary folder.
from playwright.sync_api import sync_playwright
import os,re,tempfile,time
O=os.path.join(tempfile.gettempdir(),''); res=[]
def ok(n,c,x=''): res.append((n,bool(c),x)); print(n,'PASS' if c else 'FAIL',x)
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':1280,'height':760},device_scale_factor=1.5); pg=c.new_page()
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    def login(u,w):
        pg.fill('#loginId',u);pg.fill('#password',w);pg.click('button[type=submit]')
    t=time.time();pg.goto('http://localhost:5000');pg.wait_for_selector('#loginId');lt=time.time()-t;pg.wait_for_timeout(500)
    pg.screenshot(path=O+'login.png')
    login('FA23-BSE-054','nothing');pg.wait_for_selector('.notice');ok('login wrong password',"wrong" in pg.inner_text('.notice'));pg.screenshot(path=O+'login-error.png')
    pg.goto('http://localhost:5000/summary');pg.wait_for_selector('#loginId');ok('admin page without login goes to login',pg.url.endswith(':5000/'))
    login('FA23-BSE-054','student123');pg.wait_for_selector('.choice');ok('student login + nav',pg.inner_text('nav').split('\n')==['New complaint','My complaints'],pg.inner_text('nav'))
    pg.goto('http://localhost:5000/complaints');pg.wait_for_selector('.choice');ok('student cannot open admin page',pg.url.endswith('/new-complaint'))
    pg.click('text=Submit complaint');pg.wait_for_selector('.field-error');ok('empty form 4 errors',pg.locator('.field-error').count()==4);pg.screenshot(path=O+'form-error.png',full_page=True)
    pg.check('input[value="3"]');pg.fill('#location','CS Block, Room 12');pg.fill('#title','Desk in the second row is broken');pg.fill('#description','The top of the desk has come off on one side, so two students cannot use it.')
    ok('old error message disappears after correction',pg.locator('.notice.bad').count()==0)
    pg.wait_for_timeout(200);pg.screenshot(path=O+'form.png',full_page=True)
    t=time.time();pg.click('text=Submit complaint');pg.wait_for_selector('.notice.good');st=time.time()-t;msg=pg.inner_text('.notice.good');i=re.search(r'\d+',msg)[0];ok('submit',True,msg)
    pg.click('text=See my complaints');pg.wait_for_selector('.tickets li');f=pg.inner_text('.tickets li:first-child');ok('list shows new Pending','Desk in the second' in f and 'Pending' in f);pg.screenshot(path=O+'mine.png')
    pg.click('text=Log out');login('admin','admin123');pg.wait_for_selector('tbody tr');r=pg.locator('tbody tr').first;ok('admin sees it','Desk in the second' in r.inner_text());ok('admin nav',pg.inner_text('nav').split('\n')==['Complaints','Summary'])
    r.locator('select').select_option('In Progress');r.locator('button').click();pg.wait_for_selector('.note.good');ok('status updated','In Progress' in r.locator('.status').inner_text());pg.screenshot(path=O+'admin.png')
    pg.click('nav >> text=Summary');t=time.time();pg.click('text=Generate summary');pg.wait_for_selector('tfoot');gt=time.time()-t;tot=pg.inner_text('tfoot').split();ok('summary total',tot[-1]=='9',str(tot));pg.screenshot(path=O+'summary.png',full_page=True)
    pg.click('text=Log out');login('FA23-BSE-054','student123');pg.wait_for_selector('.choice');pg.click('text=My complaints');pg.wait_for_selector('.tickets li');ok('student sees In Progress','In Progress' in pg.inner_text('.tickets li:first-child'))
    pg.click('text=Log out');pg.go_back();pg.wait_for_timeout(300);ok('back after logout stays on login',pg.locator('#loginId').count()==1)
    ok('no page errors',not errs,str(errs)); print('load %.2f submit %.2f summary %.2f'%(lt,st,gt))
    b.close()
