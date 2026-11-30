// Deterministic math-only baseline using each page's actual ordered math scripts.
// No renderer, network, browser DOM or production modifications. --write records original outputs;
// default verifies existing fixture with mixed absolute/relative tolerance, not scientific truth.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),epoch=Date.parse('2026-01-01T00:00:00Z');
const fixture=path.join(__dirname,'tool-baseline-corrected.json');
const el={a:8000,e:.1,i:51.6,raan:30,argp:40,nu:25};
const rad=Math.PI/180;
function walk(dir){return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(`${dir}/${e.name}`):e.name==='index.html'?[`${dir}/${e.name}`]:[]);}
const pages=['index.html',...walk('tools').filter(p=>!p.includes('/_template/')),...walk('study')].sort();
// Test-only adapter: replace the two legacy factories in memory, not the on-disk source.
// Restricted to the actual standalone vectors module. Not a production transpiler.
function bridgeCommon(src){
 const start=src.indexOf("    define('vec', []"),end=src.indexOf('    /* Kepler\'s equation');
 assert.ok(start>=0&&end>start,'legacy factory boundaries');
 const vectorSource=fs.readFileSync(path.join(root,'math/foundations/vectors.mjs'),'utf8');
 assert.ok(!/^import /m.test(vectorSource));
 const classic=vectorSource.replace(/^export (?=(?:function|const) )/gm,'');
 assert.ok(!/^export /m.test(classic));
 const replacement=`const foundation=(()=>{${classic}\nreturn {dot,cross,norm,unit,add,sub:subtract,scale,D2R,R2D,TWO_PI,wrap360,wrap180,wrapPi};})();
 define('vec', [], ()=>({dot:foundation.dot,cross:foundation.cross,norm:foundation.norm,unit:foundation.unit,add:foundation.add,sub:foundation.sub,scale:foundation.scale}));
 define('angles', [], ()=>({D2R:foundation.D2R,R2D:foundation.R2D,TWO_PI:foundation.TWO_PI,wrap360:foundation.wrap360,wrap180:foundation.wrap180,wrapPi:foundation.wrapPi}));
 `;
 return src.slice(0,start)+replacement+src.slice(end);
}
function build(file,stored=new Map(),pilot='none',foundation=false){
 const html=fs.readFileSync(path.join(root,file),'utf8');
 const list=[...html.matchAll(/['"]((?:\.\.\/)*)math\/([\w/-]+\.js)(?:\?t=)?['"]/g)].map(m=>'math/'+m[2]);
 const dir=path.dirname(file),own=path.join(dir,path.basename(dir)+'-math.js');
 if(fs.existsSync(path.join(root,own))) {assert.ok(html.includes(path.basename(own)));list.push(own);}
 class FixedDate extends Date {constructor(...args){super(...(args.length?args:[epoch]));}static now(){return epoch;}}
 const ctx=vm.createContext({Date:FixedDate,console,document:{createElement(){return{};}},localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)}});ctx.window=ctx;
 const pilotCode=fs.readFileSync(path.join(__dirname,'compatibility-pilot.mjs'),'utf8').replace('export function','function')+'\nglobalThis.M2Pilot={specificEnergy};';
 let readyBeforeDependent=null;
 for(const f of list){if(f==='math/time.js'&&pilot!=='none')readyBeforeDependent=!!ctx.M2Pilot;let code=fs.readFileSync(path.join(root,f),'utf8');if(foundation&&f==='math/common.js')code=bridgeCommon(code);vm.runInContext(code,ctx,{filename:f});if(f==='math/common.js'&&pilot==='sync')vm.runInContext(pilotCode,ctx);}
 // Simulated delayed import: no dependent script can use result until after classic sequence.
 if(pilot==='delayed')vm.runInContext(pilotCode,ctx);
 return {ctx,list,readyBeforeDependent};
}
function outputs(ctx,file){const m=ctx.OrbitMath, tr=ctx.TestReviewMath, oc=ctx.OrbitConstants;
 if(file==='index.html')return {constants:oc.Settings.active().mu,solver:oc.Settings.get().solver};
 if(tr)return file.includes('test-1')?{mu:tr.course.MU,hohmann:tr.maneuver.solveHohmann(7000,14000)}:{mu:tr.rpo.MU,cw:tr.rpo.cwPropagate([1,2,3,.001,.002,.003],tr.rpo.meanMotion(7000),600)};
 const n=Math.sqrt(m.constants.mu/7000**3);
 if(m.coe)return m.coe.orbitState(el);
 if(m.groundTrack)return {position:m.groundTrack.positionAt(el,m.groundTrack.orbitBasis(el),25),shortTime:m.groundTrack.shortestTimeBetween(el,25,90),turn:m.groundTrack.earthTurn(600)};
 if(m.maneuver)return m.maneuver.solveHohmann(7000,14000);
 if(m.rendezvousPlan){const a=m.rendezvousPlan.solveRendezvous('coplanar',{Rchase:7000,Rtarget:14000,phi0:30},false);return a;}
 if(m.energy)return m.energy.pointAt(m.energy.orbitFromAltitudes(400,2000),.6);
 if(m.orbit)return m.orbit.orbitValues(8000,.1,25);
 if(m.perturbation)return {rates:m.perturbation.j2Rates(8000,.1,51.6),accel:m.perturbation.accelerationsAt(600)};
 if(m.sunSync)return {inclination:m.sunSync.sunSyncInclination(7000),raan:m.sunSync.raanAfter(30,7000,m.sunSync.sunSyncInclination(7000),2)};
 if(m.frames){const s=m.frames.makeScenario({radius:7000,inclination:51.6*rad,raan:30*rad,startAngle:0,separation:20,tiltOffset:.2*rad,siteLongitude:0});return {r:m.frames.positionEci(s.target,600),ric:m.frames.ricBasis(s,600),site:m.frames.sitePositionEci(s,600)};}
 if(m.earthRotation)return {sidereal:m.earthRotation.SIDEREAL_DAY,travel:m.earthRotation.orbitTravelDuring(600)};
 if(m.burns)return m.burns.naturalNmc(n);
 if(file.includes('relative-motion-explorer')){const t=m.exact.targetSat({...el,a:7000,e:0}),ch=m.exact.chaseSatFromRic([1,2,3,.001,.002,.003],t,0);return {cw:m.cw.cwPropagate([1,2,3,.001,.002,.003],n,600),exact:m.exact.relativeStateSats(t,ch,600)};}
 throw new Error('No baseline scenario for '+file);
}
function clean(x){return JSON.parse(JSON.stringify(x,(_,v)=>{if(typeof v==='number'&&!Number.isFinite(v))throw new Error('Nonfinite snapshot');if(ArrayBuffer.isView(v))return Array.from(v);return v;}));}
function generate(foundation=false){const result={schemaVersion:1,epoch:new Date(epoch).toISOString(),description:'Original behavior snapshot only; not independent scientific reference.',pages:[],settings:{},pilot:{}};
 for(const file of pages){const {ctx,list}=build(file,new Map(),'none',foundation);assert.ok(list.length,file);const profiles={};for(const profile of ['course','wgs84']){ctx.OrbitConstants.Settings.reset();ctx.OrbitConstants.Settings.set({constants:profile,startMs:epoch});profiles[profile]=clean(outputs(ctx,file));}result.pages.push({file,mathScripts:list,profiles});}
 const file='tools/inertial-frame/orbital-elements/index.html',stored=new Map();let c=build(file,stored,'none',foundation).ctx;c.OrbitConstants.Settings.set({constants:'wgs84'});assert.equal(c.OrbitMath.constants.id,'wgs84');c=build(file,stored,'none',foundation).ctx;assert.equal(c.OrbitMath.constants.id,'wgs84');c.OrbitConstants.Settings.useShared({...c.OrbitConstants.Settings.get(),constants:'course'});assert.equal(c.OrbitMath.constants.id,'course');c=build(file,stored,'none',foundation).ctx;assert.equal(c.OrbitMath.constants.id,'wgs84');result.settings={switch:'wgs84',reload:'wgs84',shared:'course',afterSharedReload:'wgs84'};
 for(const mode of ['sync','delayed']){const b=build(file,new Map(),mode,foundation);const m=b.ctx.OrbitMath;const energy=b.ctx.M2Pilot.specificEnergy([7000,0,0],[0,8,0],m.constants.mu);assert.ok(Math.abs(energy-m.elements.elementsFromRv([7000,0,0],[0,8,0]).energy)<1e-12);assert.equal(b.readyBeforeDependent,mode==='sync');result.pilot[mode]={readyBeforeDependent:b.readyBeforeDependent,energy};}
 // Selected propagation-mode scenarios: preserve numerical behavior separately from scientific oracles.
 const c2=build('tools/relative-frame/relative-motion-explorer/index.html',new Map(),'none',foundation).ctx;
 result.propagationModes={};
 for(const profile of ['course','wgs84']){
   const snapshots={};
   for(const [name,propagator,solver,j2] of [['kepler','kepler','PD78',false],['pd78-central','cowell','PD78',false],['rk4-central','cowell','RK4',false],['pd78-j2','cowell','PD78',true]]){
     c2.OrbitConstants.Settings.reset();c2.OrbitConstants.Settings.set({constants:profile,startMs:epoch,propagator,solver,forces:{j2}});
     const m=c2.OrbitMath,t=m.exact.targetSat({...el,a:7000,e:0}),ch=m.exact.chaseSatFromRic([1,2,3,.001,.002,.003],t,0);
     snapshots[name]=clean({rect:m.exact.relativeStateSats(t,ch,600,'rectilinear'),curv:m.exact.relativeStateSats(t,ch,600,'curvilinear')});
   }
   result.propagationModes[profile]=snapshots;
 }
 return result;}
function compare(a,b,p='root'){if(typeof a==='number'){assert.ok(typeof b==='number'&&Math.abs(a-b)<=1e-10+1e-12*Math.max(Math.abs(a),Math.abs(b)),`${p}: ${a} != ${b}`);}else if(a!==null&&typeof a==='object'){assert.deepEqual(Object.keys(a),Object.keys(b),p);for(const k of Object.keys(a))compare(a[k],b[k],p+'.'+k);}else assert.equal(a,b,p);}
const foundation=process.argv.includes('--foundation-bridge');assert.ok(!(foundation&&process.argv.includes('--write')),'Never rewrite original baseline with the pilot');const data=generate(foundation);if(process.argv.includes('--write'))fs.writeFileSync(fixture,JSON.stringify(data,null,2)+'\n');else compare(JSON.parse(fs.readFileSync(fixture,'utf8')),data);console.log(`${data.pages.length} page math loaders × 2 profiles; settings and synchronous/delayed-loader pilot passed (VM only). Foundation bridge: ${foundation ? 'in-memory adapter passed' : 'not active'}.`);
