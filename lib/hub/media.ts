export type Attachment={id:string;name:string;mime:string;size:number;private:boolean};
export const CHUNK_BYTES=1024*1024;
export const MAX_SMALL_FILE=3*CHUNK_BYTES;
export const MAX_MEDIA_FILE=30*CHUNK_BYTES;
export const attachmentUrl=(id:string)=>'/api/hub/media/'+id;
export const allowedMime=['image/jpeg','image/png','image/webp','application/pdf','audio/mpeg','audio/wav','audio/ogg','audio/mp4','video/mp4','video/webm'] as const;
export function maxSize(mime:string){return mime.startsWith('audio/')||mime.startsWith('video/')?MAX_MEDIA_FILE:MAX_SMALL_FILE;}
