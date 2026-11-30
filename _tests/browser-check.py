#!/usr/bin/env python3
"""Real Chromium baseline: offline by default, no edits to protected files.
--online permits CDN requests. --chromium overrides executable path.
The pilot intercepts common.js only in browser memory and is not production code.
"""
import argparse, json, threading, functools, shutil, time
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--online',action='store_true');ap.add_argument('--chromium',default=shutil.which('chromium'));ap.add_argument('--out',default=str(ROOT/'_tests/browser-results.json'));args=ap.parse_args()
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)));threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
    files=['index.html']+[str(p.relative_to(ROOT)) for p in sorted((ROOT/'tools').rglob('index.html')) if '_template' not in p.parts]+[str(p.relative_to(ROOT)) for p in sorted((ROOT/'study').rglob('index.html'))]
    report={'networkMode':'online' if args.online else 'offline (external requests blocked deliberately)','pages':[],'pilot':{},'settings':{}}
    global partial_report, output_path
    partial_report=report; output_path=Path(args.out)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=args.chromium,args=['--no-sandbox','--enable-unsafe-swiftshader']);report['chromium']=browser.version
        def context():
            ctx=browser.new_context(viewport={'width':1280,'height':900});
            if not args.online:ctx.route('**/*',lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
            return ctx
        ctx=context()
        for file in files:
            page=ctx.new_page();errors=[];failed=[];bad=[]
            page.on('pageerror',lambda e:errors.append(str(e)));page.on('requestfailed',lambda r:failed.append({'url':r.url.replace(base,'LOCAL'),'failure':r.failure}));page.on('response',lambda r:bad.append({'url':r.url.replace(base,'LOCAL'),'status':r.status}) if r.status>=400 else None)
            try:
                page.goto(base+'/'+file,wait_until='load',timeout=10000);page.wait_for_timeout(350)
                result=page.evaluate('''()=>({title:document.title,sections:window.OrbitMath?.SECTION_NAMES||[],settings:window.OrbitConstants?.Settings?.get()||null,practice:!!window.TestReviewMath,canvasCount:document.querySelectorAll('canvas').length,mathScripts:[...document.scripts].map(s=>s.src).filter(s=>s.includes('/math/')).map(s=>new URL(s).pathname)})''')
                report['pages'].append({'file':file,**result,'errors':errors,'failedRequests':failed,'httpErrors':bad});print(file,'sections',len(result['sections']),'errors',len(errors),'failed',len(failed),flush=True)
            except Exception as e:report['pages'].append({'file':file,'navigationError':str(e),'errors':errors,'failedRequests':failed,'httpErrors':bad})
            page.close()
        # Use existing page with full original classic loader for saved and shared settings checks.
        page=ctx.new_page();path='/tools/inertial-frame/orbital-elements/index.html';page.goto(base+path,wait_until='load');page.wait_for_function('!!window.OrbitMath?.coe');
        report['settings']['initial']=page.evaluate('OrbitMath.constants.id')
        report['settings']['switch']=page.evaluate("()=>{OrbitConstants.Settings.set({constants:'wgs84'});return {id:OrbitMath.constants.id,mu:OrbitMath.coe.MU}}")
        page.reload(wait_until='load');page.wait_for_function('!!window.OrbitMath?.coe');report['settings']['reload']=page.evaluate('OrbitMath.constants.id')
        report['settings']['shared']=page.evaluate("()=>{OrbitConstants.Settings.useShared({...OrbitConstants.Settings.get(),constants:'course'});return {id:OrbitMath.constants.id,shared:OrbitConstants.Settings.isShared()}}")
        page.reload(wait_until='load');page.wait_for_function('!!window.OrbitMath?.coe');report['settings']['afterSharedReload']=page.evaluate('OrbitMath.constants.id');ctx.close()
        # Test a single-source synchronous classic facade via memory-only response substitution.
        src=(ROOT/'_tests/compatibility-pilot.mjs').read_text();classic=src.replace('export function','function')+'\n;globalThis.M2Pilot={specificEnergy};\n'
        for mode in ('synchronous-classic','async-import'):
            c=context();page=c.new_page();order=[]
            def intercept(route):
                response=route.fetch();suffix=classic if mode=='synchronous-classic' else "\nimport('/_tests/compatibility-pilot.mjs').then(m=>globalThis.M2Pilot=m);\n"
                route.fulfill(response=response,body=response.text()+suffix)
            page.route('**/math/common.js?*',intercept)
            if mode=='async-import':
                def delayed(route):time.sleep(1);route.continue_()
                page.route('**/compatibility-pilot.mjs',delayed)
            def observe(route):
                response=route.fetch();route.fulfill(response=response,body='globalThis.M2AtDependent=!!globalThis.M2Pilot;\n'+response.text())
            page.route('**/math/time.js?*',observe)
            page.goto(base+path,wait_until='load');page.wait_for_function('!!window.OrbitMath?.coe');page.wait_for_function('!!window.M2Pilot',timeout=10000)
            report['pilot'][mode]=page.evaluate('''()=>({readyBeforeDependent:window.M2AtDependent,energy: M2Pilot.specificEnergy([7000,0,0],[0,8,0],OrbitMath.constants.mu),existing:OrbitMath.elements.elementsFromRv([7000,0,0],[0,8,0]).energy})''');c.close()
        browser.close()
    server.shutdown();Path(args.out).write_text(json.dumps(report,indent=2)+'\n');print('Results:',args.out)
if __name__=='__main__':
    try:main()
    except Exception as exc:
        import traceback
        if 'partial_report' in globals():
            partial_report['status']='blocked or failed; no browser acceptance'
            partial_report['exception']=str(exc)
            output_path.write_text(json.dumps(partial_report,indent=2)+'\n')
        traceback.print_exc()
        raise SystemExit(1)
