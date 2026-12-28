const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const root=path.resolve(__dirname,'../..');
function load(relative,mocks={}){
 const filename=path.join(root,relative),mod={exports:{}},source=fs.readFileSync(filename,'utf8');
 const result=ts.transpileModule(source,{fileName:filename,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,esModuleInterop:true}});
 assert(!result.diagnostics.some(d=>d.category===ts.DiagnosticCategory.Error),relative+' failed transpilation');
 new Function('require','module','exports',result.outputText)(key=>key in mocks?mocks[key]:require(key),mod,mod.exports);
 return mod.exports;
}
const policy=load('lib/hub/ticketing.ts');
assert.equal(policy.ticketCategory('VIP'),'VIP');assert.equal(policy.ticketCategory('missing'),'Regular');
assert.equal(policy.isTicketSaleOpen({date:'2027-01-01'},'2027-01-02'),false);
assert.equal(policy.isTicketSaleOpen({endDate:'2026-12-01'},'2026-12-02'),false);
assert.equal(policy.lagosDate(Date.parse('2026-12-31T23:30:00Z')),'2027-01-01');
class HttpError extends Error{constructor(status,message){super(message);this.status=status;}}
let actor={id:'officer',name:'Officer',role:'SUPER_ADMIN'},ticketRows=[],notifications=[],auditRows=[],payment={reference:'TEST-order',kind:'festival-event',recordId:'regular',state:'paid',quantity:2,actorId:'buyer',email:'buyer@example.test',ticketBuyerName:'Buyer',ticketEvent:{eventId:'event',title:'Olojo Festival',category:'Regular',date:'2027-01-01',venue:'Ile-Ife'}};
const collections={
 hub_payments:{
  findOne:async()=>({...payment}),updateOne:async(filter,op)=>{
   if(filter.ticketIssued?.$ne===true&&payment.ticketIssued)return {modifiedCount:0};
   if(op.$set)Object.assign(payment,op.$set);
   if(op.$inc)for(const [k,v] of Object.entries(op.$inc))payment[k]=(payment[k]||0)+v;
   return {modifiedCount:1};
  }
 },
 hub_event_tickets:{
  insertMany:async rows=>ticketRows.push(...rows),
  findOne:async query=>ticketRows.find(t=>t.code===query.code&&t.eventId===query.eventId)||null,
  updateOne:async (q,op)=>{const t=ticketRows.find(t=>t.id===q.id&&t.state===q.state);if(!t)return {modifiedCount:0};Object.assign(t,op.$set);return {modifiedCount:1};}
 },
 hub_notifications:{updateOne:async(_q,op)=>notifications.push(op.$setOnInsert)},
 hub_records:{findOne:async()=>({id:'event',status:'approved'})},
 hub_audit_logs:{insertOne:async r=>auditRows.push(r)}
};
const fakeMongoose={startSession:async()=>({withTransaction:async fn=>fn(),endSession:async()=>{}})};
const modules={'mongoose':fakeMongoose,'./db':{database:async()=>({collection:n=>{assert(collections[n],n);return collections[n];}}),cleanText:(v,n)=>typeof v==='string'?v.trim().slice(0,n):'',HttpError},'./auth':{actorFor:async()=>actor,rateLimit:async()=>{}},'@/lib/hub/ticketing':policy,'@/lib/hub/media':load('lib/hub/media.ts')};
const {eligibleTicketPayment,issueEventTickets,checkIn}=load('lib/server/ticketing.ts',modules);
const req=new Request('https://example.test/api/hub/ticketing');
(async()=>{
 assert(eligibleTicketPayment(payment));for(const changed of [{state:'pending'},{reservationReleased:true},{refundedMinor:100},{refundReservedMinor:100},{fulfilment:'needs_review'}])assert(!eligibleTicketPayment({...payment,...changed}));
 await issueEventTickets({...payment,state:'pending'},{});assert.equal(ticketRows.length,0);
 await issueEventTickets({...payment},{});await issueEventTickets({...payment},{});assert.equal(ticketRows.length,2);assert.equal(new Set(ticketRows.map(t=>t.code)).size,2);assert.equal(notifications.length,1);
 const t=ticketRows[0],body={eventId:'event',code:t.code};
 actor.role='USER';await assert.rejects(checkIn(req,body),e=>e.status===403);actor.role='SUPER_ADMIN';
 await assert.rejects(checkIn(req,{...body,eventId:'another'}),e=>e.status===404);
 payment.refundReservedMinor=100;await assert.rejects(checkIn(req,body),e=>e.status===409);payment.refundReservedMinor=0;
 await checkIn(req,body);await assert.rejects(checkIn(req,body),e=>e.status===409);
 await checkIn(req,{eventId:'event',code:ticketRows[1].code});assert.equal(payment.fulfilment,'fulfilled');assert.equal(auditRows.length,2);
 const pdf=load('lib/server/ticket-pdf.ts').ticketPdf(t);assert(pdf.toString().startsWith('%PDF-1.4'));assert(pdf.toString().includes(t.code));assert(pdf.toString().endsWith('%%EOF\n'));
 if(process.env.TICKET_TEST_PDF)fs.writeFileSync(process.env.TICKET_TEST_PDF,pdf);
 console.log('PASS: ticket categories, WAT dates, payment eligibility, idempotent issuance, role denial, wrong-event/refund denial, duplicate check-in, completion and QR PDF');
})().catch(e=>{console.error(e);process.exitCode=1});
