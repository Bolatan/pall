import type {Attachment} from './hub/media';

export const isProductMedia=(mime:unknown):boolean=>typeof mime==='string'&&/^(image|video)\//.test(mime);

// Only non-private, attached images and videos can be marketplace covers.
// Legacy listings keep their first image as the default; videos are a fallback.
export function publicProductMedia(attachments:readonly Attachment[]=[],featured:unknown=''):Attachment[]{
 const media=attachments.filter(a=>!a.private&&isProductMedia(a.mime));
 const cover=media.find(a=>a.id===featured)||media.find(a=>a.mime.startsWith('image/'))||media[0];
 return cover?[cover,...media.filter(a=>a.id!==cover.id)]:[];
}
export const validProductFeaturedMedia=(attachments:readonly Attachment[],featured:unknown)=>
 !featured||typeof featured==='string'&&publicProductMedia(attachments).some(a=>a.id===featured);
