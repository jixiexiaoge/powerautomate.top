import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code=fs.readFileSync(new URL('../public/site-attribution.js',import.meta.url),'utf8');
function run(pathname,search='',referrer='',stored={},block=false) {
 const memory={...stored};
 const ctx={URL,URLSearchParams,location:{pathname,search},document:{referrer},window:{},
 sessionStorage:{getItem:k=>{if(block)throw Error('blocked');return memory[k]},setItem:(k,v)=>{if(block)throw Error('blocked');memory[k]=v}}};
 vm.runInNewContext(code,ctx);
 return {value:JSON.parse(JSON.stringify(ctx.window.siteAttribution.get())), memory};
}
test('campaign and first public landing survive internal navigation',()=>{
 const first=run('/copilot-tips/','?utm_source=youtube&utm_medium=video&utm_campaign=copilot-tips','');
 assert.deepEqual(first.value,{source:'youtube',medium:'video',campaign:'copilot-tips',landing:'/copilot-tips/'});
 const course=run('/courses/microsoft-365-copilot/','','https://powerautomate.top/copilot-tips/',first.memory);
 const home=run('/','?from=course-microsoft-365-copilot','https://powerautomate.top/courses/microsoft-365-copilot/',course.memory);
 assert.deepEqual(home.value,first.value);
});
test('no explicit campaign: verified referrer classification',()=>{
 assert.equal(run('/copilot-skill-tree/','','https://www.google.com/search?q=private').value.source,'google');
 assert.equal(run('/copilot-skill-tree/','','https://fakegoogle.com/search').value.source,'');
});
test('reject arbitrary campaign, medium, source and private path values',()=>{
 const res=run('/internal/private-client/','?utm_source=youtube&utm_medium=secret@example.com&utm_campaign=private');
 assert.deepEqual(res.value,{source:'youtube',medium:'',campaign:'',landing:''});
 assert.equal(run('/','?utm_source=someone@example.com').value.source,'');
});
test('unknown or directly opened paths are not fabricated',()=>{
 assert.deepEqual(run('/invalid/path','').value,{source:'',medium:'',campaign:'',landing:''});
 assert.equal(run('/copilot-tips/learn/008/').value.landing,'/copilot-tips/learn/008/');
});
test('storage blocked or malformed: inquiry still works',()=>{
 assert.equal(run('/cases/copilot-studio/index.html','?utm_source=linkedin','','',true).value.landing,'/cases/copilot-studio/');
 assert.equal(run('/','', '',{'xg-site-attribution-v1':'{bad'}).value.landing,'/');
});
