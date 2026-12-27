import type {CmsMedia} from '@/lib/cms';
export const editableMediaTypes=['image/jpeg','image/png','image/webp','video/mp4','video/webm','audio/mpeg','audio/wav','audio/ogg','audio/mp4'];
export const mediaSizeLimit=(mime:string)=>(/^(video|audio)\//.test(mime)?30:3)*1024*1024;
export function mediaReorder(items:CmsMedia[],fromId:string,toId:string){
 const from=items.findIndex(i=>i.id===fromId),to=items.findIndex(i=>i.id===toId);
 if(from===-1||to===-1||from===to)return items;
 const next=[...items],item=next.splice(from,1)[0];next.splice(to,0,item);return next;
}
export function validateMediaBatch(files:Pick<File,'name'|'type'|'size'>[],count:number){
 if(!files.length)return 'Choose an image, audio file or video.';
 if(count+files.length>12)return 'Attach up to 12 files.';
 for(const file of files){if(!editableMediaTypes.includes(file.type))return file.name+': unsupported file type.';if(file.size<1||file.size>mediaSizeLimit(file.type))return file.name+': exceeds the permitted file size.';}
 return '';
}
