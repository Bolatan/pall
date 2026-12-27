// Test-only preloader; never referenced by the production application.
const original=global.fetch.bind(global),charges=new Map(),refunds=new Map(),subscriptions=new Map();
const ok=data=>Response.json({status:true,data});
global.fetch=async function(resource,init={}){
 const url=new URL(typeof resource==='string'?resource:resource.url||resource.href);
 if(url.hostname==='google.serper.dev'){
  const body=JSON.parse(init.body||'{}');if(url.pathname!=='/search'||init.method!=='POST'||init.headers['X-API-KEY']!=='test-serper-secret')throw new Error('Unexpected search request');
  return Response.json({organic:body.q.includes('provider-')?[]:[{title:'External public report',snippet:'Public report about local heritage.',link:'https://example.org/ife-report'}]});
 }
 if(url.hostname==='api.groq.com'){
  const body=JSON.parse(init.body||'{}'),context=JSON.parse(body.messages?.[1]?.content||'{}');
  if(url.pathname!=='/openai/v1/chat/completions'||init.method!=='POST'||init.headers.Authorization!=='Bearer test-groq-secret'||body.model!=='openai/gpt-oss-20b'||body.include_reasoning!==false||body.response_format?.type!=='json_object'||body.messages?.[0]?.role!=='system'||body.messages?.[1]?.role!=='user'||context.sources?.some(s=>s.title==='Test artefact'))throw new Error('Unexpected Groq request or restricted source');
  if(context.question?.includes('provider-error'))return Response.json({error:{message:'Mock rate limit'}},{status:429});
  if(context.question?.includes('provider-network'))throw new Error('Mock network failure');
  if(context.question?.includes('provider-empty'))return Response.json({choices:[{message:{content:null}}]});
  let value;
  if(context.diagnostic===true)value={connected:true};
  else if(body.messages[0].content.includes('Expand a community'))value={terms:[]};
  else if(context.sources?.length&&context.question?.includes('zzqnotfoundabcxyz')&&context.sources[0].origin!=='web')value={answer:'No exact evidence',citations:[],insufficient:true};
  else if(context.sources?.length)value={answer:'Mock Groq grounded answer',citations:[context.sources[0].id],insufficient:false};
  else value={answer:'Mock Groq general answer',citations:[],insufficient:false};
  return Response.json({choices:[{message:{content:JSON.stringify(value)}}],usage:{prompt_tokens:20,completion_tokens:10}});

 }
 if(!['api.paystack.co','api.flutterwave.com'].includes(url.hostname))return original(resource,init);
 const paystack=url.hostname==='api.paystack.co',path=url.pathname.replace(/^\/v3/,'');
 const body=init.body?JSON.parse(init.body):{};
 if(path==='/transaction/initialize'||path==='/payments'){
  const reference=body.reference||body.tx_ref,amount=paystack?body.amount:Math.round(body.amount*100),email=body.email||body.customer.email,id=charges.size+100;
  const charge={id,reference,tx_ref:reference,amount:paystack?amount:amount/100,currency:'NGN',customer:{email,id:777},flw_ref:'FLW-'+reference,plan:body.plan,status:amount===120000?'abandoned':paystack?'success':'successful'};
  charges.set(reference,charge);
  if(body.plan){subscriptions.set('SUB_test123',{subscription_code:'SUB_test123',plan:{plan_code:body.plan,id:25},customer:{email,id:777},amount,status:'active',createdAt:new Date().toISOString(),email_token:'test-token',next_payment_date:new Date(Date.now()+30*86400000).toISOString()});}
  return ok(paystack?{authorization_url:'https://checkout.paystack.test/'+reference}:{link:'https://checkout.flutterwave.test/'+reference});
 }
 if(path.startsWith('/transaction/verify/')||path==='/transactions/verify_by_reference'||/^\/transactions\/\d+\/verify$/.test(path)){
   const ref=path.startsWith('/transaction/verify/')?decodeURIComponent(path.split('/').pop()):url.searchParams.get('tx_ref');
   const charge=ref==='renewal-test-01'?{id:999,reference:ref,amount:100000,currency:'NGN',customer:{email:subscriptions.get('SUB_test123')?.customer.email},status:'success'}:ref?charges.get(ref):[...charges.values()].find(d=>String(d.id)===path.split('/')[2]);
   return charge?ok(charge):Response.json({status:false,message:'not found'},{status:404});
 }
 if(path.startsWith('/plan/'))return ok({id:25,plan_code:'PLN_testmonthly',amount:100000,currency:'NGN',interval:'monthly'});
 if(path==='/subscription'&&init.method==='GET')return ok([...subscriptions.values()]);
 if(path==='/subscription/disable'){const sub=subscriptions.get(body.code);if(sub)sub.status='non-renewing';return ok({});}
 if(path.endsWith('/manage/link'))return ok({link:'https://billing.paystack.test'});
 if(path.startsWith('/subscription/'))return ok(subscriptions.get(path.split('/').pop()));
 if(path==='/refund'&&init.method==='POST'){const p=charges.get(body.transaction),r={id:1000+refunds.size,reference:body.reference,transaction:p.id,amount:body.amount,status:'processed',currency:'NGN'};refunds.set(body.reference,r);return ok(r);}
 if(path==='/refund')return ok([...refunds.values()].filter(r=>r.reference===url.searchParams.get('reference')));
 if(/^\/transactions\/\d+\/refund$/.test(path)){
  const p=[...charges.values()].find(d=>String(d.id)===path.split('/')[2]),r={id:1000+refunds.size,flw_ref:p.flw_ref,amount_refunded:body.amount,status:'completed-mpgs',comment:body.comments};refunds.set(String(r.id),r);return ok(r);
 }
 if(path.startsWith('/refunds/'))return ok(refunds.get(path.split('/').pop()));
 if(path==='/refunds')return ok([...refunds.values()]);
 if(path==='/payments/link/disable')return ok({});
 return Response.json({status:false,message:'Unimplemented test provider endpoint'},{status:404});
};
