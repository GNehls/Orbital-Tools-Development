const {test}=require('node:test');
const {execFileSync}=require('node:child_process');
const path=require('node:path');
test('reproduce original page-math baselines and VM loader pilot',()=>{
    for(const flags of [[],['--foundation-bridge']])console.log(execFileSync(process.execPath,[path.join(__dirname,'tool-baseline.js'),...flags],{encoding:'utf8'}).trim());
});
