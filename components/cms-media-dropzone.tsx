'use client';
import {useRef,useState} from 'react';
import {UploadCloud} from '@/components/icons';
import {Button} from '@/components/ui/button';
import {editableMediaTypes} from '@/lib/cms-media-editor';
export function MediaDropzone({disabled,onFiles,count,uploading}:{disabled:boolean;onFiles:(files:FileList)=>void;count:number;uploading:string}){
 const fileInput=useRef<HTMLInputElement>(null),[hover,setHover]=useState(false);
 return <div onDragOver={e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();e.dataTransfer.dropEffect=disabled?'none':'copy';if(!disabled)setHover(true);}}} onDragLeave={()=>setHover(false)} onDrop={e=>{e.preventDefault();setHover(false);if(!disabled&&e.dataTransfer.files.length)onFiles(e.dataTransfer.files);}} className={'rounded-xl border-2 border-dashed p-5 text-center space-y-2 '+(hover?'border-primary bg-primary/10':'border-border bg-muted/30')}><UploadCloud className="mx-auto h-9 w-9 text-primary"/><p className="font-medium">Drag and drop photos, audio or videos</p><p className="text-xs text-muted-foreground">{count} of 12 attachments · JPG, PNG, WebP, MP4, WebM, MP3, WAV, OGG</p><input ref={fileInput} type="file" accept={editableMediaTypes.join(',')} multiple hidden disabled={disabled} onChange={e=>{if(e.target.files)onFiles(e.target.files);e.target.value='';}}/><Button variant="outline" type="button" disabled={disabled} onClick={()=>fileInput.current?.click()}>Choose files</Button>{disabled&&!uploading&&<p className="text-xs text-muted-foreground">Confirm permission and ensure there are free attachment slots.</p>}{uploading&&<p role="status" className="text-primary text-sm">{uploading}</p>}</div>;
}
