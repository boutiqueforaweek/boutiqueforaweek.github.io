import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const script=readFileSync(new URL('../../src/_includes/sponsor-application.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
const key='bfaw-sponsor-submission:website';
function harness({query='?package=website',storage=new Map(),send,endpoint='https://handler.example/application'}={}) {
 const elements=new Map();const handlers={};const visits=[];let calls=0;
 function el(id){if(!elements.has(id)) elements.set(id,{dataset:{endpoint},hidden:false,disabled:false,value:'',textContent:'',focus(){},reset(){},reportValidity(){return true},addEventListener(name,fn){handlers[id+':'+name]=fn}});return elements.get(id)}
 class FormData { [Symbol.iterator](){return [['package','website'],['business_name','Sample']][Symbol.iterator]()} }
 runInNewContext(script,{document:{getElementById:el},location:{search:query,assign:x=>visits.push(x)},crypto:{randomUUID:()=> '91f86bed-0d2c-4ff1-9a6e-8a8e038c337b'},URLSearchParams,URL,FormData,AbortSignal,sessionStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},fetch:async()=>{calls++;return send()}});
 return {el,visits,storage,get calls(){return calls},submit:()=>handlers['sponsor-application:submit']({preventDefault(){}}),newApp:()=>handlers['new-sponsor-application:click']()};
}
test('ambiguous result prevents a second send or checkout, including reload in same tab',async()=>{
 const h=harness({send:()=>{throw Error('network interruption')}});await h.submit();assert.equal(h.calls,1);assert.equal(h.el('sponsor-submit').disabled,true);assert.match(h.el('application-result').textContent,/before submitting again/);assert.equal(JSON.parse(h.storage.get(key)).state,'uncertain');await h.submit();assert.equal(h.calls,1);
 const reload=harness({storage:h.storage,send:()=>assert.fail('duplicate send')});await reload.submit();assert.equal(reload.calls,0);assert.equal(reload.el('sponsor-submit').disabled,true);
});
test('a successful paid inquiry resumes fixed checkout without duplicating email',async()=>{
 const url='https://square.link/u/4wqtOUnp';const h=harness({send:()=>Response.json({ok:true,checkout:url})});await h.submit();assert.equal(h.calls,1);assert.deepEqual(h.visits,[url]);assert.equal(JSON.parse(h.storage.get(key)).state,'checkout');const reload=harness({storage:h.storage,send:()=>assert.fail('duplicate send')});await reload.submit();assert.equal(reload.calls,0);assert.deepEqual(reload.visits,[url]);assert.equal(reload.el('sponsor-submit').formNoValidate,true);
});
test('explicit rejection allows correction without checkout',async()=>{
 const h=harness({send:()=>Response.json({ok:false},{status:400})});await h.submit();assert.equal(h.calls,1);assert.equal(h.storage.has(key),false);assert.equal(h.el('sponsor-submit').disabled,false);
});
test('manual success records receipt; a new application must be explicitly started',async()=>{
 const h=harness({query:'?package=sponsor-bundle',send:()=>Response.json({ok:true})});await h.submit();assert.equal(h.calls,1);assert.equal(h.el('sponsor-submit').disabled,true);assert.equal(h.el('new-sponsor-application').hidden,false);await h.submit();assert.equal(h.calls,1);h.newApp();assert.equal(h.el('sponsor-submit').disabled,false);
});
test('missing endpoint disables the submit control',()=>{const h=harness({endpoint:''});assert.equal(h.el('sponsor-submit').disabled,true);});

test('retired standalone table links cannot preselect an application',()=>{for(const pkg of ['weeklong-table','two-day-table']){const h=harness({query:'?package='+pkg});assert.equal(h.el('sponsor-package').value,'');assert.equal(h.el('sponsor-submit').textContent,'Submit application');}});
test('combined card choices retain distinct locked sponsorships',()=>{for(const [pkg,label] of [['website','Website sponsor — $75'],['email','Email sponsor — $75']]){const h=harness({query:'?package='+pkg});assert.equal(h.el('app-locked-package').value,pkg);assert.equal(h.el('app-locked-label').textContent,label);assert.equal(h.el('sponsor-submit').textContent,'Continue to Square');}});
