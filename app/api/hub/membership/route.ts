import {accountEnabled} from '@/lib/auth/account-state';
import {NextResponse} from 'next/server';
import {actorFor,rateLimit} from '@/lib/server/auth';
import {database,failure,HttpError,sameOrigin} from '@/lib/server/db';
import {randomBytes} from 'node:crypto';
import {User} from '@/lib/models';
import QRCode from 'qrcode';
export const dynamic='force-dynamic';
export async function GET(req:Request){try{
 const db=await database(),code=new URL(req.url).searchParams.get('code');
 if(code){if(!/^[a-f0-9]{48}$/.test(code))throw new HttpError(404,'Invalid card.');const c=await db.collection('hub_membership_cards').findOne({code,revoked:false});const u=c?await User.findById(c.userId).lean():null;return NextResponse.json({valid:!!u&&accountEnabled(u)&&u.isActive&&u.membershipStatus==='APPROVED',name:u?.isActive&&accountEnabled(u)&&u.membershipStatus==='APPROVED'?u.name:undefined});}
 const a=(await actorFor(req))!,card=await db.collection('hub_membership_cards').findOne({userId:a.id,revoked:false});return NextResponse.json({card:card?await render(card.code):null,eligible:a.membershipStatus==='APPROVED'});
}catch(e){return failure(e);}}
async function render(code:string){const base=process.env.APP_BASE_URL;if(!base||!base.startsWith('https://'))throw new HttpError(503,'Membership verification URL not configured.');const url=new URL('/hub/verify',base);url.searchParams.set('code',code);return {code,url:url.href,qr:await QRCode.toDataURL(url.href,{width:240,margin:2})};}
export async function POST(req:Request){try{
 sameOrigin(req);const a=(await actorFor(req))!;await rateLimit('card:'+a.id,10,60);const db=await database(),body=await req.json();
 if(body.revoke){await db.collection('hub_membership_cards').updateOne({userId:a.id},{$set:{revoked:true}});return NextResponse.json({card:null});}
 if(a.membershipStatus!=='APPROVED'||body.consent!==true)throw new HttpError(403,'Approved membership and explicit consent to display your name are required.');
 const code=randomBytes(24).toString('hex'),card=await render(code);await db.collection('hub_membership_cards').updateOne({userId:a.id},{$set:{code,revoked:false,createdAt:new Date()}},{upsert:true});return NextResponse.json({card});
}catch(e){return failure(e);}}
