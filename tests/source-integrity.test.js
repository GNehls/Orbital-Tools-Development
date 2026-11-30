// Verify the immutable original archive against the explicitly reviewed migration map.
const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),original=require('../docs/Architecture_Source_Manifest.json');
const migration=require('../docs/permanent-migration-manifest.json');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=p=>fs.readFileSync(path.join(root,p));
test('Original source integrity and explicitly reviewed integration changes',()=>{
 assert.equal(migration.originalArchiveSha256,original.archiveSha256);
 const changes=new Map(migration.changes.map(x=>[x.path,x]));assert.equal(changes.size,migration.changes.length);
 for(const f of original.files){const c=changes.get(f.path);if(!c){assert.equal(sha(read(f.path)),f.sha256,f.path);continue;}
  assert.equal(c.originalSha256,f.sha256,f.path);assert.ok(c.reason);
  if(c.destination===null){assert.ok(!fs.existsSync(path.join(root,f.path)),f.path);continue;}
  assert.equal(sha(read(c.destination)),c.sha256,c.destination);
 }
 for(const c of migration.protectedMarkup){const s=read(c.path).toString();assert.equal(sha(s.slice(0,Math.max(s.lastIndexOf('<script>'),s.lastIndexOf('<script type="module">')))),c.sha256,c.path);}
 for(const p of ['math/common.js','math/index.js','math/constants','math/compatibility','_tests','frames','orbits','rpo','time','practice'])assert.ok(!fs.existsSync(path.join(root,p)),p);
 console.log(`${original.files.length-changes.size} original files unchanged; ${changes.size} reviewed changes/moves/removals; ${migration.protectedMarkup.length} page-markup prefixes preserved.`);
});
