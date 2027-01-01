import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHandler} from './worker.mjs';
const origin = 'https://bfaw-preview.pages.dev';
const valid = {package:'website',reference:'91f86bed-0d2c-4ff1-9a6e-8a8e038c337b',business_name:'Example Studio',business_category:'Photography',business_description:'Family portraits',website:'https://example.invalid',contact_name:'Sample Contact',contact_email:'sample@example.invalid'};
const env = {ALLOWED_ORIGINS:origin,BREVO_API_KEY:'synthetic',RATE_LIMIT:{limit:async()=>({success:true})},GLOBAL_LIMIT:{limit:async()=>({success:true})}};
const req=(data=valid, originValue=origin)=>new Request('https://example.invalid/application',{method:'POST',headers:{Origin:originValue,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1'},body:JSON.stringify(data)});
test('three paid options map to fixed Square links, email goes only to Kendall and is payment-pending',async()=>{
 let sent;
 const f=createHandler(async(url,init)=>{assert.equal(url,'https://api.brevo.com/v3/smtp/email');sent=JSON.parse(init.body);return Response.json({messageId:'sample'})});
 for (const [pkg,link] of Object.entries({website:'4wqtOUnp',email:'4YrTAh9e',flyer:'mIXrAFmf'})) {
  const response=await f(req({...valid,package:pkg}),env);
  assert.equal(response.status,200);
  assert.deepEqual(await response.json(),{ok:true,checkout:'https://square.link/u/'+link});
  assert.deepEqual(sent.to,[{email:'kendall@boutiqueforaweek.com'}]);
  assert.equal(sent.replyTo.email,valid.contact_email);
  assert.match(sent.textContent,/not proof of payment/);
  assert.equal(sent.headers.IdempotencyKey,valid.reference);
 }
});
test('venue and table choices only send applications, never payment links',async()=>{
 let sent;
 const f=createHandler(async(_,init)=>{sent=JSON.parse(init.body);return Response.json({messageId:'sample'})});
 for (const pkg of ['presenting-venue','community-venue','sponsor-bundle','vendor-bundle']) {
  const response=await f(req({...valid,package:pkg}),env);
  assert.deepEqual(await response.json(),{ok:true});
  assert.match(sent.textContent,/capacity and availability/);
 }
});
test('invalid inputs and missing origin or credentials fail before email',async()=>{
 const f=createHandler(async()=>{assert.fail('unexpected external email')});
 for (const data of [{...valid,contact_email:'a\r\nb@example.com'},{...valid,business_name:' '},{...valid,package:'meal'},{...valid,package:'weeklong-table'},{...valid,package:'two-day-table'},{...valid,package:'__proto__'},{...valid,checkout:'https://evil.invalid'},{...valid,website:'javascript:alert(1)'},{...valid,website_check:'bot'},{...valid,notes:'x'.repeat(25000)}]) assert.equal((await f(req(data),env)).status,400);
 assert.equal((await f(req(valid,'https://evil.invalid'),env)).status,403);
 assert.equal((await f(req(),{...env,BREVO_API_KEY:''})).status,503);
 assert.equal((await f(req(),{...env,RATE_LIMIT:{limit:async()=>({success:false})}})).status,429);
});
test('provider error does not redirect to payment',async()=>{
 const f=createHandler(async()=>Response.json({error:'synthetic failure'},{status:500}));
 assert.equal((await f(req(),env)).status,502);
});

test('formatted email keeps grouping, price and payment status; escapes all submitted content', async()=>{
 let sent; const handler=createHandler(async(_,init)=>{sent=JSON.parse(init.body);return Response.json({messageId:'mock'})});
 const response=await handler(req({...valid,business_name:'<img src=x onerror=alert(1)>',notes:'First line\nSecond line'}),env);
 assert.equal(response.status,200);
 for (const value of ['Boutique for a Week','Selected sponsorship','$75','Payment pending','Business information','Primary contact','Sponsorship details','First line<br>Second line','&lt;img src=x onerror=alert(1)&gt;']) assert.ok(sent.htmlContent.includes(value),value);
 assert.ok(!sent.htmlContent.includes('<img src=x')); assert.match(sent.textContent,/Payment pending/);
 await handler(req({...valid,package:'presenting-venue',table_needs:'Power outlet'}),env);
 for(const value of ['$5,000','Application received','Table needs','Power outlet']) assert.ok(sent.htmlContent.includes(value),value);
 assert.ok(!sent.htmlContent.includes('Payment pending'));
});
