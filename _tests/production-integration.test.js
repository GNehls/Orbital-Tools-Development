const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const OM=require('../math/index.js'),root=path.resolve(__dirname,'..');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
test('Classic bundle source and generated-region digests match manifest',()=>{
 const m=require('../docs/classic-bundle-manifest.json'),reg=require('../docs/module-registry.json');
 assert.deepEqual(m.sources.map(x=>x.path).sort(),[reg.entryPoint,...reg.modules.map(x=>x.path)].sort());
 for(const f of m.sources)assert.equal(sha(fs.readFileSync(path.join(root,f.path))),f.sha256,f.path);
 const s=fs.readFileSync(path.join(root,'math/propagation/solvers.js'),'utf8'),a='    // BEGIN GENERATED CANONICAL MODULES — do not edit\n',b='    // END GENERATED CANONICAL MODULES\n';
 assert.ok(s.includes(a)&&s.includes(b));assert.equal(sha(s.slice(s.indexOf(a),s.indexOf(b)+b.length)),m.generatedSha256);
});
test('Classic bridge exposes canonical API and only supported tableaux',async()=>{
 const K=await import('../math/index.mjs');assert.deepEqual(Object.keys(OM.canonical).sort(),Object.keys(K).sort());
 assert.deepEqual(OM.OC.SOLVERS,K.TABLEAUS);assert.deepEqual(OM.OC.SOLVER_IDS.slice().sort(),['PD78','RK4']);
 const r=[7000,0,0],v=[0,8,0],epoch=Date.UTC(2026,0,1);
 for(const profile of ['course','wgs84']){
  const c=OM.OC.SETS[profile],m=OM.bind(c),mu=c.mu;
  const q=K.propagateKepler(r,v,1800,mu);assert.deepEqual(m.keplerPropagator.kepler(r,v,1800),{r:q.r,v:q.v});
  const n=K.circularMeanMotion(7000,mu),state=[1,2,3,.001,.002,.003];assert.deepEqual(m.cw.cwPropagate(state,n,300),K.cwPropagate(state,n,300));
  const cfg={mu,earth:{...m.forces.DEFAULT_CONSTANTS,...c},epoch,solver:'PD78'};
  const p=K.propagateCowell(r,v,1800,cfg),actual=m.cowell.propagate(r,v,1800,{constants:c,epoch,solver:'PD78'});assert.deepEqual(actual.r,p.r);assert.deepEqual(actual.v,p.v);
  const prepared=K.createCowellStepper(cfg);assert.deepEqual(prepared(r,v,1800,epoch),p);
  assert.throws(()=>m.cowell.propagate(r,v,1800,{constants:c,epoch,solver:'DP45'}));assert.throws(()=>m.cowell.propagate(r,v,1800,{constants:c,epoch,solver:'RKF45'}));
 }
});
