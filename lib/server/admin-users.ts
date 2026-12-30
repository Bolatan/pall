import {randomBytes} from 'node:crypto';
import {Types} from 'mongoose';
import {User} from '@/lib/models';
import type {AccountStatus,MembershipStatus,UserRole} from '@/lib/auth/types';
import {canManageAccount,membershipStatuses,normalizedManagedRoles,primaryRole,rolesFor,versionOf,versionFilter} from '@/lib/auth/account-state';
import {audit,passwordHash,publicUser,requireRole,rateLimit,validatePassword} from './auth';
import {database,HttpError,cleanText,validEmail,validPhone} from './db';
const select='name email phone quarter role roles isActive accountStatus membershipStatus membershipApprovedBy membershipApprovedAt createdAt updatedAt';
const escape=(v:string)=>v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export async function adminUsers(request:Request){
 await requireRole(request,['SUPER_ADMIN']);await database();
 const p=new URL(request.url).searchParams,q=cleanText(p.get('q'),120),page=Math.max(1,Math.min(100000,Math.floor(Number(p.get('page'))||1))),limit=25;
 const state=p.get('status')||'current',filter:any=state==='deleted'?{accountStatus:'deleted'}:state==='disabled'?{accountStatus:'disabled'}:state==='enabled'?{accountStatus:{$in:[null,'enabled']}}:{accountStatus:{$ne:'deleted'}};
 if(q){const regex=new RegExp(escape(q),'i');filter.$or=['name','email','phone','role','roles','quarter','membershipStatus'].map(k=>({[k]:regex}));}
 const [users,total]=await Promise.all([User.find(filter).select(select).sort({createdAt:-1,_id:-1}).skip((page-1)*limit).limit(limit).lean(),User.countDocuments(filter)]);
 return {users:users.map(publicUser),page,limit,total,pages:Math.max(1,Math.ceil(total/limit))};
}
async function revoke(id:string){
 const db=await database();
 await Promise.all(['hub_sessions','hub_otp','hub_resets'].map(name=>db.collection(name).deleteMany({userId:id})));
}
function fields(body:any,old?:any){
 const name=cleanText(body.name,120),email=cleanText(body.email,254).toLowerCase(),phone=cleanText(body.phone,20),quarter=cleanText(body.quarter,120);
 const status=body.membershipStatus as MembershipStatus,accountStatus=body.accountStatus as AccountStatus;
 if(!name||(!email&&!phone)||email&&!validEmail(email)||phone&&!validPhone(phone))throw new HttpError(400,'Enter a name and valid email or international phone number.');
 if(!membershipStatuses.includes(status)||!['enabled','disabled'].includes(accountStatus))throw new HttpError(400,'Choose a valid role, membership and account status.');
 const roles=normalizedManagedRoles(body.roles??[body.role,...(old?rolesFor(old).filter(r=>r!==old.role):[])],status);if(!roles)throw new HttpError(400,'Choose one or more valid roles.');
 const password=body.password===undefined||body.password===''?undefined:validatePassword(body.password);
 if(!old&&!password)throw new HttpError(400,'Set an initial password of 12–128 characters.');
 return {name,email,phone,quarter,role:primaryRole(roles),roles,membershipStatus:status,accountStatus,password};
}
async function ensureUnique(email:string,phone:string,id?:string){
 const contacts=[...(email?[{email}]:[]),...(phone?[{phone}]:[])];
 if(await User.exists({$or:contacts,...(id?{_id:{$ne:id}}:{})}))throw new HttpError(409,'Email or phone is already reserved by an existing account. Search deleted accounts to restore one.');
}
const conflict=(e:unknown)=>{if((e as any)?.code===11000)throw new HttpError(409,'Email or phone is already reserved by an existing account.');throw e;};
export async function manageUser(request:Request,body:any){
 const actor=await requireRole(request,['SUPER_ADMIN']);await rateLimit('admin-user-crud:'+actor.id,40,15);await database();
 const op=body?.operation;if(!['create','update','delete','restore'].includes(op))throw new HttpError(400,'Invalid operation.');
 if(op==='create'){
  const f=fields(body);await ensureUnique(f.email,f.phone);
  const salt=randomBytes(24).toString('hex'),now=new Date();
  try{
   const u=await User.create({name:f.name,...(f.email?{email:f.email}:{}),...(f.phone?{phone:f.phone}:{}),quarter:f.quarter,role:f.role,roles:f.roles,membershipStatus:f.membershipStatus,accountStatus:f.accountStatus,isActive:false,authVersion:0,passwordSalt:salt,passwordHash:passwordHash(f.password!,salt),...(f.membershipStatus!=='PENDING'?{membershipApprovedBy:actor.id,membershipApprovedAt:now}:{})});
   await audit(actor,'USER_CREATED','ADMIN',String(u._id),{role:f.role,roles:f.roles,membershipStatus:f.membershipStatus,accountStatus:f.accountStatus});return publicUser(u);
  }catch(e){return conflict(e);}
 }
 const id=cleanText(body.id,32);if(!Types.ObjectId.isValid(id))throw new HttpError(400,'Invalid account ID.');
 const old=await User.findById(id).lean();if(!old)throw new HttpError(404,'Account not found.');
 if(!canManageAccount(actor,{id,role:old.role,roles:old.roles}))throw new HttpError(403,'Super administrator accounts and your own account are protected.');
 const expected=old.updatedAt?.toISOString?.()||'';
 if(typeof body.updatedAt!=='string'||body.updatedAt!==expected)throw new HttpError(409,'Account changed. Refresh and reopen before making changes.');
 const filter={_id:id,role:{$ne:'SUPER_ADMIN' as const},roles:{$ne:'SUPER_ADMIN' as const},updatedAt:old.updatedAt??{$exists:false},...versionFilter(versionOf(old))};
 if(op==='delete'||op==='restore'){
  if(op==='delete'&&old.accountStatus==='deleted'||op==='restore'&&old.accountStatus!=='deleted')throw new HttpError(409,'Account state already changed.');
  const changed=await User.findOneAndUpdate(filter,{$set:{accountStatus:op==='delete'?'deleted':'disabled',authVersion:versionOf(old)+1}},{new:true,runValidators:true});
  if(!changed)throw new HttpError(409,'Account changed. Refresh and retry.');
  await revoke(id);await audit(actor,op==='delete'?'USER_DELETED':'USER_RESTORED','ADMIN',id,{accountStatus:changed.accountStatus});return publicUser(changed);
 }
 if(old.accountStatus==='deleted')throw new HttpError(409,'Restore the deleted account before editing.');
 const f=fields(body,old);await ensureUnique(f.email,f.phone,id);
 const contactChanged=f.email!==(old.email||'')||f.phone!==(old.phone||'');
 const securityChanged=contactChanged||!!f.password||f.role!==old.role||JSON.stringify(f.roles)!==JSON.stringify(rolesFor(old))||f.accountStatus!==(old.accountStatus||'enabled')||f.membershipStatus!==old.membershipStatus;
 const set:Record<string,unknown>={name:f.name,quarter:f.quarter,role:f.role,roles:f.roles,membershipStatus:f.membershipStatus,accountStatus:f.accountStatus},unset:Record<string,string>={};
 if(f.email)set.email=f.email;else unset.email='';
 if(f.phone)set.phone=f.phone;else unset.phone='';
 if(contactChanged)set.isActive=false;
 if(securityChanged)set.authVersion=versionOf(old)+1;
 if(f.password){const salt=randomBytes(24).toString('hex');set.passwordSalt=salt;set.passwordHash=passwordHash(f.password,salt);}
 if(f.membershipStatus!==old.membershipStatus){if(f.membershipStatus==='PENDING'){unset.membershipApprovedBy='';unset.membershipApprovedAt='';}else{set.membershipApprovedBy=actor.id;set.membershipApprovedAt=new Date();}}
 try{
  const changed=await User.findOneAndUpdate(filter,{$set:set,...(Object.keys(unset).length?{$unset:unset}:{})},{new:true,runValidators:true});
  if(!changed)throw new HttpError(409,'Account changed. Refresh and retry.');
  if(securityChanged)await revoke(id);
  await audit(actor,'USER_UPDATED','ADMIN',id,{contactChanged,passwordChanged:!!f.password,role:f.role,roles:f.roles,membershipStatus:f.membershipStatus,accountStatus:f.accountStatus});
  return publicUser(changed);
 }catch(e){return conflict(e);}
}
