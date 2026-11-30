const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const matrix=require('../docs/traceability.json'),manifest=require('../docs/Architecture_Source_Manifest.json');
const root=path.resolve(__dirname,'..');
test('Traceability: source hashes, exact ranges, tests, draft equation numbers and source comments',()=>{
 assert.equal(matrix.sourceArchiveSha256,manifest.archiveSha256);const ids=new Set(), numbers=new Set();
 const science=fs.readFileSync(path.join(__dirname,'scientific-regression.test.js'),'utf8');
 const foundations=fs.readFileSync(path.join(__dirname,'foundations.test.js'),'utf8');
 const doc=fs.readFileSync(path.join(root,matrix.draftManuscript),'utf8');
 const equations=new Map([...doc.matchAll(/<!-- @eq ([\w-]+) -->\s*(?:\$\$|```math)\s*([\s\S]*?)\\tag\{(\d+)\}\s*(?:\$\$|```)/g)].map(m=>[m[1],Number(m[3])]));
 for(const row of matrix.records){assert.ok(!ids.has(row.id),row.id);ids.add(row.id);
  if(row.equationNumber!==null){assert.ok(!numbers.has(row.equationNumber),row.id);numbers.add(row.equationNumber);assert.equal(equations.get(row.id),row.equationNumber);assert.ok(doc.includes(`Implementation Reference — ${row.id}, Equation (${row.equationNumber})`));}
  let commented=false;
  for(const loc of [...row.implementation,...(row.legacyImplementation||[])]){
   const b=fs.readFileSync(path.join(root,loc.path));assert.equal(crypto.createHash('sha256').update(b).digest('hex'),loc.sha256,loc.path);const lines=b.toString().split('\n');
   assert.ok(loc.lines[0]>0&&loc.lines[1]<=lines.length&&loc.lines[0]<=loc.lines[1],`${row.id} ${loc.path}`);
   const excerpt=lines.slice(loc.lines[0]-1,loc.lines[1]).join('\n')+(loc.declarationLine?'\n'+lines[loc.declarationLine-1]:'');
   for(const name of loc.function.split(' / '))assert.ok(excerpt.includes(name.replace(' tableau (constant)','')),`${row.id} ${loc.path}: ${name}`);
   if(row.equationNumber!==null&&excerpt.includes(`@eq ${row.id} — Equation (${row.equationNumber})`))commented=true;
   if(row.equationNumber!==null&&row.implementation.includes(loc))assert.ok(doc.includes(`\`${loc.path}::${loc.function}\` (lines ${loc.lines[0]}–${loc.lines[1]})`),`${row.id} markdown exact range`);
  }
  if(row.equationNumber!==null){if(row.commentStatus.startsWith('Draft'))assert.ok(commented,row.id);else assert.match(row.commentStatus,/Deferred/);}
  if(row.verification.testSelector)assert.ok(foundations.includes(row.verification.testSelector),row.id);
  for(const id of row.verification.tests){if(id.startsWith('_tests/'))assert.ok(fs.existsSync(path.join(root,id)),id);else assert.ok(science.includes(id),id);}
 }
 assert.equal(numbers.size,matrix.draftEquationCount);assert.equal(equations.size,numbers.size);assert.deepEqual([...numbers].sort((a,b)=>a-b),Array.from({length:numbers.size},(_,i)=>i+1));
 // Every comment in the new formula modules must have a matching registered ID and number.
 for(const file of require('../docs/module-registry.json').modules.map(m=>m.path))for(const m of fs.readFileSync(path.join(root,file),'utf8').matchAll(/@eq ([\w-]+) — Equation \((\d+)\)/g))assert.equal(equations.get(m[1]),Number(m[2]),file);
 console.log(`${ids.size} requirement records and ${numbers.size} draft equations checked; final manuscript/production integration remain open.`);
});
