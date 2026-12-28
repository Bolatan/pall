'use client';
import {useEffect,useState} from 'react';
import {Button} from '@/components/ui/button';
import {CheckCircle,Image as ImageIcon,Video} from '@/components/icons';
import {attachmentUrl,type Attachment} from '@/lib/hub/media';
import {isProductMedia,publicProductMedia} from '@/lib/product-media';

function MediaPreview({url,mime,name}:{url:string;mime:string;name:string}){
 const [failed,setFailed]=useState(false);
 return failed?<p className="grid min-h-28 place-items-center p-3 text-center text-sm text-muted-foreground">Preview unavailable for this file.</p>:mime.startsWith('video/')?<video src={url} aria-label={name} controls playsInline preload="metadata" onError={()=>setFailed(true)} className="h-40 w-full rounded-md bg-black object-contain"/>:<img src={url} alt={name} onError={()=>setFailed(true)} className="h-40 w-full rounded-md bg-muted object-contain"/>;
}
function LocalPreview({file}:{file:File}){
 const [url,setUrl]=useState('');
 useEffect(()=>{const href=URL.createObjectURL(file);setUrl(href);return()=>URL.revokeObjectURL(href);},[file]);
 return <div className="rounded-lg border p-2 min-w-0">{url&&<MediaPreview key={url} url={url} mime={file.type} name={file.name}/>}<p className="truncate text-sm mt-1">{file.name}</p><p className="text-xs text-muted-foreground">Uploading…</p></div>;
}
export function ProductMediaEditor({attachments,featuredMediaId,pending,busy,onUpload,onFeature,onRemove}:{attachments:Attachment[];featuredMediaId:unknown;pending:File[];busy:boolean;onUpload:(files:File[])=>void;onFeature:(id:string)=>void;onRemove:(id:string)=>void}){
 const media=attachments.filter(a=>isProductMedia(a.mime)),featured=publicProductMedia(attachments,featuredMediaId)[0]?.id;
 return <section className="grid gap-3 rounded-xl border bg-muted/20 p-4">
  <div><h3 className="font-semibold flex items-center gap-2"><ImageIcon className="h-5 w-5 text-primary"/> Product images &amp; videos</h3><p className="mt-1 text-sm text-muted-foreground">Upload multiple JPEG, PNG or WebP images (up to 3 MB each) and MP4 or WebM videos (up to 30 MB each). Choose one as the featured media. Authorised public media appears after listing approval.</p></div>
  <label className="grid gap-1.5 text-sm font-medium">Upload product media<input type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" disabled={busy||attachments.length>=8} onChange={e=>{const files=Array.from(e.currentTarget.files||[]);e.currentTarget.value='';if(files.length)onUpload(files);}} className="w-full rounded border bg-background p-2 text-sm"/></label>
  <p className="text-xs text-muted-foreground">{attachments.length} / 8 total attachments saved for this listing. Private evidence cannot be selected as featured media.</p>
  {!media.length&&!pending.length&&<p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No product media yet. Uploaded images and videos will appear here for preview.</p>}
  <div className="grid gap-3 sm:grid-cols-2">{media.map(a=><article key={a.id} className={'grid gap-2 rounded-lg border p-3 min-w-0 '+(featured===a.id?'border-primary bg-primary/5':'bg-card')}>
    <MediaPreview url={attachmentUrl(a.id)} mime={a.mime} name={a.name}/>
    <div className="flex justify-between items-start gap-2"><a className="min-w-0 truncate text-sm text-primary underline" title={a.name} href={attachmentUrl(a.id)} target="_blank" rel="noreferrer">{a.name}</a><span className="text-xs shrink-0">{a.private?'Private':a.mime.startsWith('video/')?<Video className="h-4 w-4"/>:'Image'}</span></div>
    <div className="flex flex-wrap items-center gap-2">{!a.private&&<label className="flex items-center gap-2 text-sm font-medium"><input type="radio" name="featured-product-media" checked={featured===a.id} disabled={busy} onChange={()=>onFeature(a.id)}/>{featured===a.id?<><CheckCircle className="h-4 w-4 text-primary"/> Featured media</>:'Set as featured'}</label>}<Button type="button" variant="outline" size="sm" disabled={busy} className="ml-auto" onClick={()=>onRemove(a.id)}>Remove</Button></div>
   </article>)}{pending.map((file,index)=><LocalPreview key={file.name+file.lastModified+index} file={file}/>)}</div>
 </section>;
}
