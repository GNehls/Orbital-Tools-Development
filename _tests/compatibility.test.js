const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const OM=require('../math/index.js');
test('ESM vs generated classic pilot vs existing elements energy',async()=>{
 const esm=await import('./compatibility-pilot.mjs');
 const src=fs.readFileSync(require.resolve('./compatibility-pilot.mjs'),'utf8');
 const ctx=vm.createContext({});
 vm.runInContext(src.replace('export function','function')+'\nglobalThis.M2Pilot={specificEnergy};',ctx);
 for(const profile of ['course','wgs84']){
   const m=OM.bind(OM.OC.SETS[profile]);const r=[7000,0,0],v=[0,8,0];
   const a=esm.specificEnergy(r,v,m.constants.mu),b=ctx.M2Pilot.specificEnergy(r,v,m.constants.mu);
   assert.equal(a,b);assert.ok(Math.abs(a-m.elements.elementsFromRv(r,v).energy)<1e-12);
 }
});
test('equation comment synchronization demonstration (fixture only)',()=>{
 const src=fs.readFileSync(require.resolve('./compatibility-pilot.mjs'),'utf8');
 // 14 is illustrative from the example manuscript; never assigned as final.
 const assigned={'ORB-001':14};const out=src.replace(/(@eq ([\w-]+) — Equation )\((?:pending|\d+)\)/g,(_,prefix,id)=>`${prefix}(${assigned[id]})`);
 assert.match(out,/@eq ORB-001 — Equation \(14\)/);assert.match(src,/Equation \(pending\)/);
 const line=out.split('\n').findIndex(x=>x.includes('@eq ORB-001'))+1;
 assert.match(out.split('\n')[line],/return/);
});
