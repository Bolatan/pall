import {NextResponse} from 'next/server';
import {actorFor,rateLimit} from '@/lib/server/auth';
import {failure,HttpError,sameOrigin} from '@/lib/server/db';
import {createHash} from 'node:crypto';
export const dynamic='force-dynamic';
export async function POST(req:Request){try{
 sameOrigin(req);const a=(await actorFor(req))!;await rateLimit('image:'+a.id,10,60);
 const {CLOUDINARY_CLOUD_NAME:cloud,CLOUDINARY_API_KEY:key,CLOUDINARY_API_SECRET:secret}=process.env;
 if(!cloud||!key||!secret)throw new HttpError(503,'Public image upload is not configured.');
 const form=await req.formData(),file=form.get('file');
 if(form.get('consent')!=='true'||!(file instanceof Blob)||file.size>4*1024*1024||file.size<12)throw new HttpError(400,'Provide an authorised public image (maximum 4 MB).');
 const b=Buffer.from(await file.arrayBuffer()),ok=b.subarray(0,3).equals(Buffer.from([255,216,255]))||b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP';
 if(!ok)throw new HttpError(400,'Use a JPEG, PNG or WebP image.');
 const timestamp=Math.floor(Date.now()/1000).toString(),folder='pall/public';
 const body=new FormData();body.set('file',file);body.set('timestamp',timestamp);body.set('folder',folder);body.set('api_key',key);body.set('signature',createHash('sha1').update('folder='+folder+'&timestamp='+timestamp+secret).digest('hex'));
 const result=await fetch('https://api.cloudinary.com/v1_1/'+encodeURIComponent(cloud)+'/image/upload',{method:'POST',body,signal:AbortSignal.timeout(30000)});const j=await result.json();if(!result.ok||typeof j.secure_url!=='string')throw new HttpError(502,'Image upload failed.');
 return NextResponse.json({url:j.secure_url});
}catch(e){return failure(e);}}
