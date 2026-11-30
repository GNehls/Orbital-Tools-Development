// Original freeze check; M3 allows only named inactive math modules and root manuscript.
// In later milestones replace the all-original freeze with a separately reviewed change allowlist.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const manifest=require('../docs/Architecture_Source_Manifest.json');
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
function walk(dir='') {return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>{const p=path.posix.join(dir,e.name);if(e.name==='.git'||e.name==='node_modules'||e.name==='__pycache__')return [];return e.isDirectory()?walk(p):[p];});}
test('Original files unchanged except explicitly recorded mathematical and deployment changes',()=>{
 const changes=require('../docs/approved-math-changes.json').files;
 const approved=new Map(changes.map(x=>[x.path,x]));assert.equal(approved.size,changes.length);
 const scope=new Set(["_tests/cowell.test.js", "_tests/orbits-math.test.js", "_tests/perturbations.test.js", "math/README.md", "math/common.js", "math/elements.js", "math/propagation/cowell.js", "math/propagation/kepler.js", "math/propagation/perturbations.js", "math/propagation/propagate.js", "math/propagation/solvers.js", "math/relative-motion/cw.js", "math/relative-motion/exact.js", "math/time.js", "tools/inertial-frame/inertial-rendezvous/inertial-rendezvous-math.js"]);
 assert.deepEqual([...approved.keys()].sort(),[...scope].sort());
 const deploy=require('../docs/deployment-changes.json');
 assert.deepEqual(deploy.files.map(x=>x.path).sort(),['.gitignore','README.md']);
 assert.deepEqual(deploy.additions,['.nojekyll']);
 for(const x of deploy.files){assert.ok(!approved.has(x.path));approved.set(x.path,x);}
 const orig=new Set(manifest.files.map(f=>f.path));assert.equal(orig.size,manifest.totalFiles);
 for(const f of manifest.files){const b=fs.readFileSync(path.join(root,f.path));if(approved.has(f.path)){const change=approved.get(f.path);assert.equal(change.originalSha256,f.sha256,f.path);assert.equal(digest(b),change.sha256,f.path);}else{assert.equal(b.length,f.sizeBytes,f.path);assert.equal(digest(b),f.sha256,f.path);}}
 const registry=require('../docs/module-registry.json');
 const allowed=new Set(['.nojekyll','MATHEMATICS.md','AGENTS.md','CONTRIBUTING.md','ARCHITECTURE.md',registry.entryPoint,...registry.modules.flatMap(m=>[m.path,m.path.replace(/\.mjs$/,'.README.md')]),'math/index.README.md','math/compatibility/build-classic.cjs','math/compatibility/README.md',...registry.subsystems.map(s=>s.guide)]);
 const additions=walk().filter(p=>!orig.has(p));assert.ok(additions.every(p=>p.startsWith('_tests/')||p.startsWith('docs/')||allowed.has(p)),`Unauthorized additions: ${additions.join(', ')}`);
 console.log(`Verified ${orig.size-approved.size} unchanged original files and ${approved.size} approved changed files; ${additions.length} additions restricted to approved paths.`);
});
