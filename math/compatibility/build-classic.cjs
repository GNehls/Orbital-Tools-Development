// Build the synchronous, self-contained classic loader from the canonical ESM sources.
// Build dependency: TypeScript 5.8.3 (set NODE_PATH for a global installation).
// No runtime build tool, module fetch, or asynchronous initialization is needed.
'use strict';
const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
if(ts.version!=='5.8.3')throw Error('Install TypeScript 5.8.3 to reproduce the checked-in build');
const crypto=require('node:crypto'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const root=path.resolve(__dirname,'..');
const begin='    // BEGIN GENERATED CANONICAL MODULES — do not edit\n',end='    // END GENERATED CANONICAL MODULES\n';
const registry=require('../../docs/module-registry.json');
const ids=[...new Set([registry.entryPoint,...registry.modules.map(m=>m.path)])].map(x=>x.replace(/^math\//,'')).sort();
const modules=ids.map(id=>{
 const source=fs.readFileSync(path.join(root,id),'utf8');
 const out=ts.transpileModule(source,{fileName:id.replace(/\.mjs$/,'.ts'),reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,removeComments:true}});
 if(out.diagnostics.some(d=>d.category===ts.DiagnosticCategory.Error))throw Error(id+': '+JSON.stringify(out.diagnostics));
 return `${JSON.stringify(id)}:function(module,exports,require){\n${out.outputText}\n}`;
});
const generated=begin+`    const canonical = (()=>{\n        const modules={${modules.join(',\n')}};\n        const cache=Object.create(null);\n        function load(id){\n            if(Object.hasOwn(cache,id))return cache[id].exports;\n            if(!Object.hasOwn(modules,id))throw Error('Unknown canonical module '+id);\n            const m={exports:{}};cache[id]=m;\n            modules[id](m,m.exports,rel=>{\n                if(!rel.startsWith('.'))throw Error('Nonrelative canonical dependency '+rel);\n                const parts=id.split('/').slice(0,-1);\n                for(const p of rel.split('/')){if(p==='..')parts.pop();else if(p!=='.')parts.push(p);}\n                return load(parts.join('/'));\n            });\n            return m.exports;\n        }\n        return Object.freeze(load('index.mjs'));\n    })();\n`+end;
const file=path.join(root,'propagation/solvers.js'),old=fs.readFileSync(file,'utf8');
const a=old.indexOf(begin),b=old.indexOf(end);
if(a<0||b<a)throw Error('Missing canonical generation markers');
const next=old.slice(0,a)+generated+old.slice(b+end.length);
const manifestFile=path.resolve(root,'../docs/classic-bundle-manifest.json');
const manifest=JSON.stringify({typescript:ts.version,generatedSha256:sha(generated),sources:ids.map(id=>({path:'math/'+id,sha256:sha(fs.readFileSync(path.join(root,id)))}))},null,2)+'\n';
if(process.argv.includes('--check')){if(next!==old||fs.readFileSync(manifestFile,'utf8')!==manifest)throw Error('Stale classic canonical bundle');console.log('Classic canonical bundle matches portable sources');}else {fs.writeFileSync(file,next);fs.writeFileSync(manifestFile,manifest);}
