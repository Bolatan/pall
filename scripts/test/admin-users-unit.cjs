const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
function load(file,mocks={}){const mod={exports:{}};new Function('require','module','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}}).outputText)(key=>mocks[key]||require(key),mod,mod.exports);return mod.exports;}
const state=load('lib/auth/account-state.ts');
const users=[],collections=new Map();let seq=1,tick=0;
const timestamp=()=>new Date(1700000000000+ ++tick*1000);
const id=()=>String(seq++).padStart(24,'0');
const matches=(doc,q)=>Object.entries(q).every(([k,v])=>{
 if(k==='$or')return v.some(p=>matches(doc,p));
 const a=doc[k];
 if(v instanceof RegExp)return v.test(a??'');
 if(v instanceof Date)return +a===+v;
 if(v&&typeof v==='object'){
  if('$in' in v)return v.$in.some(x=>x===a||x===null&&a==null);
  if('$ne' in v)return a!==v.$ne;
  if('$nin' in v)return !v.$nin.includes(a);
  if('$exists' in v)return (a!==undefined)===v.$exists;
  if('$gt' in v)return a>v.$gt;
 }
 return v===a;
});
const copy=doc=>doc?{...doc}:null;
function apply(doc,patch){Object.assign(doc,patch.$set||{});for(const k of Object.keys(patch.$unset||{}))delete doc[k];for(const [k,v] of Object.entries(patch.$inc||{}))doc[k]=(doc[k]||0)+v;return doc;}
function query(rows){let out=rows;const q={select(){return q;},sort(){out=[...out].reverse();return q;},skip(n){out=out.slice(n);return q;},limit(n){out=out.slice(0,n);return q;},lean:async()=>Array.isArray(out)?out.map(copy):copy(out),then(resolve,reject){return Promise.resolve(copy(out)).then(resolve,reject);}};return q;}
const User={find:q=>query(users.filter(u=>matches(u,q))),findById:id=>query(users.find(u=>u._id===id)),findOne:q=>query(users.find(u=>matches(u,q))),exists:async q=>users.some(u=>matches(u,q)),countDocuments:async q=>users.filter(u=>matches(u,q)).length,create:async u=>{const doc={...u,_id:id(),createdAt:timestamp(),updatedAt:timestamp()};users.push(doc);return copy(doc);},findOneAndUpdate:async(q,patch)=>{const doc=users.find(u=>matches(u,q));if(!doc)return null;apply(doc,patch);doc.updatedAt=timestamp();return copy(doc);}};
function rows(name){if(!collections.has(name))collections.set(name,[]);return collections.get(name);}
const db={collection(name){const r=rows(name);return {insertOne:async doc=>r.push(doc),findOne:async q=>copy(r.find(x=>matches(x,q))),findOneAndDelete:async q=>{const i=r.findIndex(x=>matches(x,q));return i<0?null:r.splice(i,1)[0];},deleteMany:async q=>{for(let i=r.length-1;i>=0;i--)if(matches(r[i],q))r.splice(i,1);},deleteOne:async q=>{const i=r.findIndex(x=>matches(x,q));if(i>=0)r.splice(i,1);},updateOne:async(q,p)=>{let d=r.find(x=>matches(x,q));if(!d){d={...q};r.push(d);}return apply(d,p);},findOneAndUpdate:async(q,p)=>{let d=r.find(x=>matches(x,q));if(!d){d={...q};r.push(d);}return apply(d,p);}};}};
class HttpError extends Error{constructor(status,message){super(message);this.status=status;}}
const dbmock={database:async()=>db,HttpError,cleanText:(v,n)=>typeof v==='string'?v.trim().slice(0,n):'',validEmail:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),validPhone:v=>/^\+[1-9]\d{7,14}$/.test(v)};
const mockResponse={json(data){const cookies=new Map();return {data,cookies:{set:(k,v)=>cookies.set(k,v),get:k=>cookies.get(k)}};}};
const messages=[];
const common={'@/lib/models':{User},'@/lib/auth/account-state':state,'./db':dbmock};
const auth=load('lib/server/auth.ts',{...common,'next/server':{NextResponse:mockResponse},'./notifications':{notifyContact:async(...a)=>messages.push(a),emailConfigured:()=>true,smsConfigured:()=>true}});
const admin=load('lib/server/admin-users.ts',{...common,'./auth':auth});
const req=(token,query='')=>new Request('https://example.org/api/admin/users'+query,{headers:token?{cookie:'pall_access='+token}:{}});
const password='secure-test-password';
const expectStatus=(fn,status)=>assert.rejects(fn,e=>e.status===status);
(async()=>{
 process.env.AUTH_CODE_SECRET='test-secret-test-secret-test-secret-32';
 process.env.APP_BASE_URL='https://example.org';
 const seed=async(role,email)=>User.create({name:role,email,role,membershipStatus:'APPROVED',isActive:true,passwordSalt:'salt',passwordHash:auth.passwordHash(password,'salt')});
 const superUser=await seed('SUPER_ADMIN','super@example.org'),staff=await seed('PALACE_ADMIN','staff@example.org'),legacy=await seed('MEMBER','legacy@example.org');
 // A registered active administrator gets sign-in MFA, never another activation.
 const staffDoc=users.find(u=>u._id===staff._id),beforeMfa=staffDoc.updatedAt;
 let login=await auth.login({identifier:staff.email,password});
 assert.equal(login.data.verificationPurpose,'mfa');assert.match(messages.at(-1)[1],/Verify your.*sign-in/);assert(!/activate your account/i.test(messages.at(-1)[2]));
 const staffCode=messages.at(-1)[2].match(/\d{6}/)[0],mfaSession=await auth.verify({identifier:staff.email,code:staffCode});
 assert.equal(mfaSession.data.verificationPurpose,'mfa');assert(staffDoc.isActive);assert.equal(staffDoc.updatedAt,beforeMfa);
 assert.equal((await auth.actorFor(req(mfaSession.cookies.get('pall_access')))).id,staff._id);
 await expectStatus(()=>auth.verify({identifier:staff.email,code:staffCode}),400);
 const sentBefore=messages.length;await auth.resend({identifier:staff.email});assert.equal(messages.length,sentBefore);
 const restoredSession=await auth.refresh(new Request('https://example.org/api/auth/refresh',{headers:{cookie:'pall_refresh='+mfaSession.cookies.get('pall_refresh')}}));
 assert.equal((await auth.actorFor(req(restoredSession.cookies.get('pall_access')))).id,staff._id);assert.equal(messages.length,sentBefore);
 assert(!restoredSession.data.verificationPurpose);
 login=await auth.login({identifier:legacy.email,password});assert(!login.data.requiresVerification);assert.equal(messages.length,sentBefore);
 const session=await auth.makeSession(superUser),staffSession=await auth.makeSession(staff);
 const superReq=req(session.cookies.get('pall_access')),staffReq=req(staffSession.cookies.get('pall_access'));
 await expectStatus(()=>admin.adminUsers(req()),401);
 await expectStatus(()=>admin.adminUsers(staffReq),403);
 await expectStatus(()=>admin.manageUser(staffReq,{operation:'create'}),403);
 const draft={operation:'create',name:' Ade ',email:' ADE@example.org ',phone:'+2348012345678',quarter:'Ilare',role:'MEMBER',membershipStatus:'APPROVED',accountStatus:'enabled',password};
 const created=await admin.manageUser(superReq,draft);
 assert.equal(created.email,'ade@example.org');assert.equal(created.isActive,false);assert.equal(created.role,'MEMBER');assert.equal(created.accountStatus,'enabled');
 assert(!('passwordHash' in created)&&!('passwordSalt' in created)&&!('authVersion' in created));
 let doc=users.find(x=>x._id===created.id);assert.equal(doc.passwordHash,auth.passwordHash(password,doc.passwordSalt));assert.notEqual(doc.passwordHash,password);
 await expectStatus(()=>admin.manageUser(superReq,draft),409);
 await expectStatus(()=>admin.manageUser(superReq,{...draft,email:'new@example.org',phone:'',password:'short'}),400);
 await expectStatus(()=>admin.manageUser(superReq,{...draft,role:'SUPER_ADMIN',email:'new@example.org',phone:''}),400);
 await expectStatus(()=>admin.manageUser(superReq,{operation:'delete',id:superUser._id,updatedAt:superUser.updatedAt.toISOString()}),403);
 assert.equal((await admin.adminUsers(req(session.cookies.get('pall_access'),'?q=ade%40example.org'))).total,1);
 assert.equal((await admin.adminUsers(req(session.cookies.get('pall_access'),'?q=%5B'))).total,0);
 const activated=await auth.login({identifier:created.email,password});assert(activated.data.requiresVerification);assert.equal(activated.data.verificationPurpose,'activation');
 const code=messages.at(-1)[2].match(/\d{6}/)[0];
 const userSession=await auth.verify({identifier:created.email,code});assert.equal(userSession.data.verificationPurpose,'activation');assert.equal(userSession.data.user.isActive,true);const userToken=userSession.cookies.get('pall_access');assert.equal((await auth.actorFor(req(userToken))).id,created.id);
 const verified=auth.publicUser(doc);const afterActivation=messages.length;assert(!(await auth.login({identifier:created.email,password})).data.requiresVerification);assert.equal(messages.length,afterActivation);
 await auth.forgot({identifier:created.email});const resetToken=messages.at(-1)[2].match(/token=([a-f0-9]+)/)[1];
 const disabled=await admin.manageUser(superReq,{...draft,operation:'update',id:created.id,updatedAt:verified.updatedAt,password:'',accountStatus:'disabled'});
 assert.equal(disabled.accountStatus,'disabled');assert.equal(disabled.isActive,true);
 await expectStatus(()=>auth.actorFor(req(userToken)),401);
 await expectStatus(()=>auth.login({identifier:created.email,password}),401);
 await expectStatus(()=>auth.verify({identifier:created.email,code}),400);
 await expectStatus(()=>auth.reset({token:resetToken,password:'new-secure-password'}),400);
 const before=messages.length;await auth.forgot({identifier:created.email});await auth.resend({identifier:created.email});assert.equal(messages.length,before);
 await expectStatus(()=>admin.manageUser(superReq,{...draft,operation:'update',id:created.id,updatedAt:verified.updatedAt,password:''}),409);
 const deleted=await admin.manageUser(superReq,{operation:'delete',id:created.id,updatedAt:disabled.updatedAt});
 assert.equal(deleted.accountStatus,'deleted');
 assert(!(await admin.adminUsers(superReq)).users.some(u=>u.id===created.id));
 assert.equal((await admin.adminUsers(req(session.cookies.get('pall_access'),'?status=deleted'))).users[0].id,created.id);
 await expectStatus(()=>admin.manageUser(superReq,draft),409);
 await expectStatus(()=>admin.manageUser(superReq,{...draft,operation:'update',id:created.id,updatedAt:deleted.updatedAt,password:''}),409);
 const restored=await admin.manageUser(superReq,{operation:'restore',id:created.id,updatedAt:deleted.updatedAt});assert.equal(restored.id,created.id);assert.equal(restored.accountStatus,'disabled');
 const edited=await admin.manageUser(superReq,{...draft,operation:'update',id:created.id,updatedAt:restored.updatedAt,email:'changed@example.org',password:'new-secure-password'});
 assert.equal(edited.isActive,false);assert.equal(edited.accountStatus,'enabled');assert.equal(doc.passwordHash,auth.passwordHash('new-secure-password',doc.passwordSalt));
 await expectStatus(()=>auth.actorFor(req(userToken)),401);
 await expectStatus(()=>auth.login({identifier:edited.email,password}),401);
 assert((await auth.login({identifier:edited.email,password:'new-secure-password'})).data.requiresVerification);
 const legacySession=await auth.makeSession(legacy);assert.equal((await auth.actorFor(req(legacySession.cookies.get('pall_access')))).id,legacy._id);
 // A stale session inserted after revocation is still rejected by the account version.
 rows('hub_sessions').push({accessHash:auth.sha('old'),userId:created.id,accessUntil:new Date(Date.now()+60000),authVersion:0});await expectStatus(()=>auth.actorFor(req('old')),401);
 for(const action of ['USER_CREATED','USER_UPDATED','USER_DELETED','USER_RESTORED'])assert(rows('hub_audit_logs').some(x=>x.action===action));
 assert(!JSON.stringify(rows('hub_audit_logs')).includes('new-secure-password'));
 console.log('PASS: Super Admin CRUD, password hashing, one-time activation, distinct admin MFA, session refresh without OTP, session invalidation, authorization, audit and restoration.');
})().catch(e=>{console.error(e);process.exitCode=1;});
