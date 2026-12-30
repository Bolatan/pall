import { createHash, createHmac, randomBytes, randomInt, scryptSync, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { Types } from 'mongoose';
import {accountEnabled,versionOf,versionFilter,enabledFilter,rolesFor,hasAnyRole,primaryRole,normalizedManagedRoles} from '@/lib/auth/account-state';
import { User } from '@/lib/models';
import type { UserPublic, UserRole } from '@/lib/auth/types';
import { database, HttpError, cleanText, validEmail, validPhone } from './db';
import { notifyContact, emailConfigured, smsConfigured } from './notifications';
const ACCESS_MS=15*60*1000, REFRESH_MS=7*24*60*60*1000, OTP_MS=10*60*1000;
export const staffRoles: UserRole[]=['PALACE_ADMIN','SUPER_ADMIN','UNION_OFFICER','CONTENT_EDITOR','CHIEF','NEWS_AUTHOR'];
export const adminRoles: UserRole[]=['PALACE_ADMIN','SUPER_ADMIN','UNION_OFFICER'];
export const cmsEditorRoles:UserRole[]=[...adminRoles,'NEWS_AUTHOR'];
export const sha=(x:string)=>createHash('sha256').update(x).digest('hex');
function otpDigest(code:string) {
  if (!process.env.AUTH_CODE_SECRET || process.env.AUTH_CODE_SECRET.length < 32) throw new HttpError(503,'Account verification is not configured.');
  return createHmac('sha256',process.env.AUTH_CODE_SECRET).update(code).digest('hex');
}
export const passwordHash=(password:string,salt:string)=>scryptSync(password,salt,64).toString('hex');
function equal(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);}
function normalizeIdentifier(raw:unknown){return cleanText(raw,254).toLowerCase();}
function userFilter(identifier:string){return identifier.includes('@')?{email:identifier}:{phone:identifier};}
export function publicUser(u:any):UserPublic {
  return {id:String(u._id),name:u.name,email:u.email,phone:u.phone,quarter:u.quarter,role:primaryRole(rolesFor(u)),roles:rolesFor(u),isActive:u.isActive,membershipStatus:u.membershipStatus,
    accountStatus:u.accountStatus??'enabled',updatedAt:u.updatedAt?.toISOString?.()||'',membershipApprovedBy:u.membershipApprovedBy,membershipApprovedAt:u.membershipApprovedAt?.toISOString?.(),createdAt:u.createdAt?.toISOString?.()||new Date().toISOString()};
}
export async function rateLimit(key:string, max=8, minutes=15) {
  const db=await database(), bucket=Math.floor(Date.now()/(minutes*60000));
  const id=sha(key+':'+bucket);
  const doc=await db.collection('hub_rate_limits').findOneAndUpdate({ _id:id as any },{$inc:{count:1},$setOnInsert:{expiresAt:new Date((bucket+2)*minutes*60000)}},{upsert:true,returnDocument:'after'});
  if((doc?.count||0)>max)throw new HttpError(429,'Too many attempts. Please try again later.');
}
export async function audit(actor:UserPublic,action:string,category='ADMIN',targetId?:string,details:Record<string,unknown>={}) {
  const db=await database();
  await db.collection('hub_audit_logs').insertOne({id:randomBytes(16).toString('hex'),timestamp:new Date().toISOString(),actorId:actor.id,actorName:actor.name,actorRole:actor.role,action,category,targetId,details});
}
export function validatePassword(p:unknown){if(typeof p!=='string'||p.length<12||p.length>128)throw new HttpError(400,'Use a password with 12–128 characters.');return p;}
function cookie(request:Request,name:string){return request.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1)||'';}
const ACCESS='pall_access', REFRESH='pall_refresh';
function setCookies(res:NextResponse,access:string,refresh:string) {
  const opts={httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict' as const,path:'/'};
  res.cookies.set(ACCESS,access,{...opts,maxAge:access?ACCESS_MS/1000:0});
  res.cookies.set(REFRESH,refresh,{...opts,maxAge:refresh?REFRESH_MS/1000:0});
}
export async function makeSession(u:any,verificationPurpose?:'activation'|'mfa'){
  const db=await database(),access=randomBytes(32).toString('hex'),refresh=randomBytes(32).toString('hex');
  const accessUntil=new Date(Date.now()+ACCESS_MS),refreshUntil=new Date(Date.now()+REFRESH_MS);
  await db.collection('hub_sessions').insertOne({accessHash:sha(access),refreshHash:sha(refresh),userId:String(u._id),authVersion:versionOf(u),accessUntil,refreshUntil,createdAt:new Date()});
  const session={accessToken:'',refreshToken:'',accessTokenExpiresAt:+accessUntil,refreshTokenExpiresAt:+refreshUntil,user:publicUser(u)};
  const res=NextResponse.json({user:session.user,session,...(verificationPurpose?{verificationPurpose}:{})});setCookies(res,access,refresh);return res;
}
export async function actorFor(request:Request, required=true):Promise<UserPublic|null> {
  const token=cookie(request,ACCESS);if(!token){if(required)throw new HttpError(401,'Please sign in.');return null;}
  const db=await database();const session=await db.collection('hub_sessions').findOne({accessHash:sha(token),accessUntil:{$gt:new Date()}});
  if(session&&Types.ObjectId.isValid(session.userId)){
    const u=await User.findById(session.userId).lean();
    if(u?.isActive&&accountEnabled(u)&&versionOf(u)===versionOf(session))return publicUser(u);
  }
  if(required)throw new HttpError(401,'Session expired. Sign in again.');
  return null;
}
export async function refresh(request:Request){
  const token=cookie(request,REFRESH);if(!token)throw new HttpError(401,'Session expired.');
  const db=await database();const s=await db.collection('hub_sessions').findOneAndDelete({refreshHash:sha(token),refreshUntil:{$gt:new Date()}});
  if(!s||!Types.ObjectId.isValid(s.userId))throw new HttpError(401,'Session expired.');
  const u=await User.findById(s.userId).lean();if(!u?.isActive||!accountEnabled(u)||versionOf(u)!==versionOf(s))throw new HttpError(401,'Session expired.');
  return makeSession(u);
}
export async function logout(request:Request){
  const token=cookie(request,REFRESH);const access=cookie(request,ACCESS);
  if(token||access){const db=await database();await db.collection('hub_sessions').deleteMany({$or:[{refreshHash:sha(token)},{accessHash:sha(access)}]});}
  const res=NextResponse.json({message:'Signed out.'});setCookies(res,'','');return res;
}
async function issueOtp(u:any,purpose:'activation'|'mfa'){
  const code=String(randomInt(100000,1000000)),db=await database(),digest=otpDigest(code);
  // Separate challenge records are consumed atomically; no OTP is returned to the browser.
  await db.collection('hub_otp').updateOne({userId:String(u._id)},{$set:{digest,purpose,authVersion:versionOf(u),expiresAt:new Date(Date.now()+OTP_MS)}},{upsert:true});
  try {
    const subject=purpose==='activation'?'Activate your Ilé-Ifẹ̀ community account':'Verify your Ilé-Ifẹ̀ sign-in';
    const verification=`Your verification code is ${code}. It expires in 10 minutes. Do not share this code.`;
    const intro=purpose==='activation'?'Welcome to the Ilé-Ifẹ̀ Community Platform. Enter this code on the verification screen to activate your account.':'Enter this code to securely complete your sign-in.';
    await notifyContact({email:u.email,phone:u.phone},subject,u.email?intro+'\n\n'+verification+'\n\nIf you did not request this, you can ignore this email.':verification,'verification');
  }
  catch (e){await db.collection('hub_otp').deleteOne({userId:String(u._id),digest});throw e;}
}
export async function register(body:any){
  const email=cleanText(body.email,254).toLowerCase(),phone=cleanText(body.phone,20),name=cleanText(body.name,120),quarter=cleanText(body.quarter,120),password=validatePassword(body.password);
  if(!name||(!validEmail(email)&&!validPhone(phone)))throw new HttpError(400,'Enter a valid name and email address or international phone number.');
  if((email&&!validEmail(email))||(phone&&!validPhone(phone)))throw new HttpError(400,'Invalid contact.');
  if(email?!emailConfigured():!smsConfigured())throw new HttpError(503,'Verification delivery is not configured.');
  await database();await rateLimit('register:'+ (email||phone),3,60);
  if(await User.exists(userFilter(email||phone)))throw new HttpError(409,'Account already registered. Sign in or request verification again.');
  const salt=randomBytes(24).toString('hex');
  const u=await User.create({...(email?{email}:{}),...(!email&&phone?{phone}:{}),name,quarter,passwordSalt:salt,passwordHash:passwordHash(password,salt),role:'USER',isActive:false,membershipStatus:'PENDING'});
  await issueOtp(u,'activation');
  return NextResponse.json({message:'Verification code sent.',requiresVerification:true,verificationPurpose:'activation'},{status:201});
}
export async function login(body:any){
  const identifier=normalizeIdentifier(body.identifier),password=typeof body.password==='string'?body.password:'';
  if(!identifier||!password||password.length>128)throw new HttpError(400,'Enter valid credentials.');
  await database();await rateLimit('login:'+identifier,8);
  const u=await User.findOne(userFilter(identifier));
  // Existing PBKDF2 legacy hashes cannot be used as scrypt hashes; use password recovery for legacy accounts.
  if(!u||!accountEnabled(u)||!equal(passwordHash(password,u.passwordSalt),u.passwordHash))throw new HttpError(401,'Invalid credentials. Use password recovery if your account predates this upgrade.');
  if(!u.isActive){await issueOtp(u,'activation');return NextResponse.json({requiresVerification:true,verificationPurpose:'activation',message:'Verification code sent.'});}
  if(hasAnyRole(u,staffRoles)){await issueOtp(u,'mfa');return NextResponse.json({requiresVerification:true,verificationPurpose:'mfa',message:'Administrative sign-in requires a second verification code.'});}
  await audit(publicUser(u),'LOGIN','AUTH');
  return makeSession(u);
}
export async function resend(body:any){
  const identifier=normalizeIdentifier(body.identifier);await database();await rateLimit('resend:'+identifier,3,30);
  const u=await User.findOne(userFilter(identifier));
  // Do not issue an MFA challenge without the password-authenticated login step.
  if(u&&accountEnabled(u)&&!u.isActive)await issueOtp(u,'activation');
  return NextResponse.json({message:'If the account is awaiting activation, a new code will be sent.'});
}
export async function verify(body:any){
  const identifier=normalizeIdentifier(body.identifier),code=cleanText(body.code,6);
  if(!/^\d{6}$/.test(code))throw new HttpError(400,'Enter a six-digit code.');
  const db=await database();await rateLimit('verify:'+identifier,6,15);
  const u=await User.findOne(userFilter(identifier));if(!u||!accountEnabled(u))throw new HttpError(400,'Invalid or expired code.');
  const verificationPurpose=u.isActive?'mfa':'activation';
  const challenge=await db.collection('hub_otp').findOneAndDelete({userId:String(u._id),digest:otpDigest(code),expiresAt:{$gt:new Date()},purpose:verificationPurpose});
  if(!challenge||versionOf(challenge)!==versionOf(u))throw new HttpError(400,'Invalid or expired code.');
  let verifiedUser=u;
  if(verificationPurpose==='activation'){
   const activated=await User.findOneAndUpdate({_id:u._id,...enabledFilter,...versionFilter(versionOf(u))},{$set:{isActive:true}},{new:true});
   if(!activated)throw new HttpError(400,'Invalid or expired code.');
   verifiedUser=activated;
   if(activated.membershipStatus==='PENDING'&&!hasAnyRole(activated,staffRoles)){
    const {notifyApproval}=await import('./approval-alerts');
    await notifyApproval(db,publicUser(activated),{target:{type:'membership',id:String(activated._id)},label:'New verified membership application',roles:adminRoles,revision:'activation'});
   }
  }
  await audit(publicUser(verifiedUser),'VERIFIED_SIGN_IN','AUTH',undefined,{verificationPurpose});
  return makeSession(verifiedUser,verificationPurpose);
}
export async function forgot(body:any){
  const identifier=normalizeIdentifier(body.identifier);const db=await database();await rateLimit('reset:'+identifier,3,60);
  const u=await User.findOne(userFilter(identifier));
  if(u&&accountEnabled(u)){
    const token=randomBytes(32).toString('hex');await db.collection('hub_resets').updateOne({userId:String(u._id)},{$set:{digest:sha(token),authVersion:versionOf(u),expiresAt:new Date(Date.now()+30*60000)}},{upsert:true});
    const site=process.env.APP_BASE_URL||process.env.NEXT_PUBLIC_SITE_URL;
    if(!site||!site.startsWith('https://'))throw new HttpError(503,'Password recovery URL is not configured.');
    const link=`${site.replace(/\/$/,'')}/reset-password?token=${token}`;
    const recovery=u.email?`We received a request to reset your password.\n\n${link}\n\nThis link expires in 30 minutes. If you did not request a password reset, you can safely ignore this email.`:`Reset your password: ${link}. Link expires in 30 minutes.`;
    await notifyContact({email:u.email,phone:u.phone},'Reset your Ilé-Ifẹ̀ password',recovery,'password-reset');
  }
  return NextResponse.json({message:'If an account exists, password reset instructions will be sent to its verified contact.'});
}
export async function reset(body:any){
  const password=validatePassword(body.newPassword),token=cleanText(body.token,128);
  if(!/^[a-f0-9]{64}$/.test(token))throw new HttpError(400,'Invalid reset token.');
  const db=await database();const record=await db.collection('hub_resets').findOneAndDelete({digest:sha(token),expiresAt:{$gt:new Date()}});
  if(!record)throw new HttpError(400,'Invalid or expired reset token.');
  const salt=randomBytes(24).toString('hex');
  const updated=await User.findOneAndUpdate({_id:record.userId,...enabledFilter,...versionFilter(versionOf(record))},{$set:{passwordHash:passwordHash(password,salt),passwordSalt:salt,authVersion:versionOf(record)+1}},{new:true});
  if(!updated)throw new HttpError(400,'Invalid or expired reset token.');
  await db.collection('hub_otp').deleteMany({userId:record.userId});
  await db.collection('hub_sessions').deleteMany({userId:record.userId});
  return NextResponse.json({message:'Password updated. Please sign in.'});
}
export async function requireRole(request:Request,roles:UserRole[]){const a=await actorFor(request);if(!a||!hasAnyRole(a,roles))throw new HttpError(403,'You do not have permission.');return a;}
export async function listMembers(request:Request){await requireRole(request,adminRoles);await database();const users=(await User.find({accountStatus:{$ne:'deleted'}}).select('name email phone quarter role roles isActive accountStatus membershipStatus membershipApprovedBy membershipApprovedAt createdAt updatedAt').sort({createdAt:-1}).limit(1000).lean()).map(publicUser);return {allUsers:users,pending:users.filter(u=>accountEnabled(u)&&u.membershipStatus==='PENDING')};}
export async function changeMember(request:Request,body:any){
  const a=await requireRole(request,adminRoles);const id=cleanText(body.targetUserId,32);
  if(!Types.ObjectId.isValid(id)||!['APPROVED','REJECTED'].includes(body.action)||id===a.id)throw new HttpError(400,'Invalid membership change.');
  const u=await User.findById(id);if(!u||!u.isActive||!accountEnabled(u)||hasAnyRole(u,staffRoles))throw new HttpError(403,'Cannot change administrative membership.');
  u.membershipStatus=body.action;u.membershipApprovedBy=a.id;u.membershipApprovedAt=new Date();
  const nextRoles=normalizedManagedRoles(rolesFor(u),u.membershipStatus)!;u.role=primaryRole(nextRoles);
  const changed=await User.findOneAndUpdate({_id:u._id,role:{$nin:staffRoles},roles:{$nin:staffRoles},isActive:true,...enabledFilter,...versionFilter(versionOf(u)),updatedAt:u.updatedAt??{$exists:false}},{$set:{role:u.role,roles:nextRoles,membershipStatus:u.membershipStatus,membershipApprovedBy:a.id,membershipApprovedAt:u.membershipApprovedAt}},{new:true});
  if(!changed)throw new HttpError(409,'Account changed. Refresh and retry.');
  await audit(a,'MEMBERSHIP_'+body.action,'MEMBERSHIP',id);return publicUser(changed);
}
export async function changeRole(request:Request,body:any){
  const a=await requireRole(request,['SUPER_ADMIN']);const id=cleanText(body.targetUserId,32);
  if(!Types.ObjectId.isValid(id)||id===a.id)throw new HttpError(400,'Invalid role change.');
  const u=await User.findById(id);if(!u||!u.isActive||!accountEnabled(u)||hasAnyRole(u,['SUPER_ADMIN']))throw new HttpError(403,'Cannot change a super administrator.');
  const roles=normalizedManagedRoles(body.roles??[body.role,...rolesFor(u).filter(r=>r!==u.role)],u.membershipStatus);if(!roles)throw new HttpError(400,'Invalid role change.');const role=primaryRole(roles);
  const changed=await User.findOneAndUpdate({_id:u._id,role:{$ne:'SUPER_ADMIN' as const},roles:{$ne:'SUPER_ADMIN' as const},...enabledFilter,...versionFilter(versionOf(u)),updatedAt:u.updatedAt??{$exists:false}},{$set:{role,roles,authVersion:versionOf(u)+1}},{new:true});if(!changed)throw new HttpError(409,'Account changed. Refresh and retry.');const db=await database();await db.collection('hub_sessions').deleteMany({userId:id});await db.collection('hub_otp').deleteMany({userId:id});await db.collection('hub_resets').deleteMany({userId:id});await audit(a,'ROLE_CHANGED','ADMIN',id,{role,roles});
  return publicUser(changed);
}
