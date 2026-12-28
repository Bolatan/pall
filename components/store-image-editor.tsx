'use client';

import {useEffect,useState} from 'react';
import {Image as ImageIcon} from '@/components/icons';
import {Button} from '@/components/ui/button';
import {attachmentUrl,type Attachment} from '@/lib/hub/media';
import {storefrontImageAttachment} from '@/lib/hub/catalog';

export function StoreImagePreview({src,name}:{src:string;name:string}){
 const [failed,setFailed]=useState(false);
 return failed?<p className="rounded border border-dashed p-4 text-sm text-muted-foreground">Image preview unavailable. Try replacing the image.</p>:<img src={src} alt={name} className="max-h-64 w-full rounded-lg bg-muted object-contain" onError={()=>setFailed(true)}/>;
}

export function StoreImageEditor({attachments,selected,pending,busy,onUpload,onRemove}:{attachments:Attachment[];selected:unknown;pending?:File;busy:boolean;onUpload:(file:File)=>void;onRemove:(id:string)=>void}){
 const asset=storefrontImageAttachment(attachments,selected),[localUrl,setLocalUrl]=useState('');
 useEffect(()=>{
  if(!pending){setLocalUrl('');return;}
  const href=URL.createObjectURL(pending);setLocalUrl(href);
  return()=>URL.revokeObjectURL(href);
 },[pending]);
 const limit=attachments.length>=8&&!asset;
 const preview=pending?localUrl:asset?attachmentUrl(asset.id):'';
 return <section className="grid gap-3 rounded-lg border bg-card p-3">
  <h3 className="flex items-center gap-2 font-semibold"><ImageIcon className="h-5 w-5 text-primary"/> Store image</h3>
  <p className="text-xs text-muted-foreground">Choose a JPEG, PNG or WebP image up to 3 MB. You can preview it before saving. It will become the store's cover only after profile approval and publication consent.</p>
  {preview?<StoreImagePreview key={preview} src={preview} name={pending?.name||asset?.name||'Store image'}/>:<p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No store image selected.</p>}
  <div className="flex flex-wrap items-center gap-2">
   <label className="grid flex-1 min-w-0 gap-1 text-sm font-medium">{asset?'Replace store image':'Upload store image'}<input aria-label="Upload store image" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy||limit} className="w-full rounded border bg-background p-2 text-sm" onChange={e=>{const file=e.currentTarget.files?.[0];e.currentTarget.value='';if(file)onUpload(file);}}/></label>
   {asset&&<Button type="button" variant="outline" size="sm" disabled={busy} onClick={()=>onRemove(asset.id)}>Remove image</Button>}
  </div>
  {pending&&<p role="status" className="text-xs text-muted-foreground">Uploading {pending.name}…</p>}
  {!pending&&asset&&<p className="text-xs text-muted-foreground">{asset.name} — selected store image</p>}
  {limit&&<p className="text-xs text-muted-foreground">Remove an attachment to make room for a store image.</p>}
 </section>;
}
