#!/usr/bin/env python3
"""Isolated Chromium verification of the unchanged classic loader order, not live tool interaction."""
import json, re, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
loader=(root/'math/index.js').read_text()
files=re.findall(r"'([^']+\.js)'",loader.split('const FILES = [',1)[1].split('];',1)[0])
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    try:
        page=browser.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        for name in files:page.add_script_tag(content=(root/'math'/name).read_text())
        result=page.evaluate('''()=>{
            const OM=OrbitMath, S=OrbitConstants.Settings, results=[];
            for(const profile of ['course','wgs84']){
                S.set({constants:profile}); const C=OrbitConstants.SETS[profile],r=[7000,0,0],v=[0,8,0],dt=1800;
                const k=OM.keplerPropagator.kepler(r,v,dt),p=OM.cowell.propagate(r,v,dt,{constants:C,solver:'PD78',epoch:0});
                const n=OM.canonical.circularMeanMotion(7000,C.mu),s=[1,2,3,.001,.002,.003];
                const c=OM.cw.cwPropagate(s,n,300),d=OM.canonical.cwPropagate(s,n,300);
                results.push({profile,positionDifferenceKm:Math.hypot(...k.r.map((x,i)=>x-p.r[i])),cwDifference:Math.hypot(...c.map((x,i)=>x-d[i]))});
            }
            return {exports:Object.keys(OM.canonical).length,solvers:OM.cowell.solverIds(),results};
        }''')
        assert not errors,errors
        assert sorted(result['solvers'])==['PD78','RK4'] and result['exports']==174
        assert all(r['positionDifferenceKm']<1e-6 and r['cwDifference']==0 for r in result['results']),result
        # Load static HTML content directly without file/network navigation.
        page.set_content((root/'docs/mathematics/index.html').read_text(),wait_until='domcontentloaded')
        anchors=page.locator('[id^="eq-"]').count();svg=page.locator('mjx-container > svg').count()
        assert anchors==207 and svg==909,(anchors,svg)
        print(json.dumps({'chromium':browser.version,'classicLoader':'PASS','scriptCount':len(files),'result':result,'html':{'equationAnchors':anchors,'svgExpressions':svg}},indent=2))
    finally:browser.close()
