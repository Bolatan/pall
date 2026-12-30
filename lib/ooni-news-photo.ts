import {safeMediaUrl,type CmsMedia} from '@/lib/cms';
import {ifeImages,ifeImageCredits} from '@/lib/ife-theme';
export type OoniNewsImage={url:string;filePhoto:boolean;mediaId?:string;imageCaption?:string;imageCredit?:string;imageSourceUrl?:string;imageLicenseUrl?:string};
const portrait=ifeImageCredits.find(credit=>credit.image===ifeImages.ooni)!;
export function ooniNewsFilePhoto(language='en'):OoniNewsImage{
 return {url:ifeImages.ooni,filePhoto:true,imageCaption:language==='yo'?'Àwòrán àtijọ́ Ọọ̀ni; kì í ṣe àwòrán ìṣẹ̀lẹ̀ yìí.':'File photo of the Ooni, not a photograph of this event.',imageCredit:portrait.author,imageSourceUrl:portrait.source,imageLicenseUrl:portrait.licenseUrl};
}
export function ooniNewsImage(data:Record<string,any>,media:CmsMedia[]=[],language='en'):OoniNewsImage{
 const cover=safeMediaUrl(data.image),photos=media.filter(m=>m.mime.startsWith('image/')&&safeMediaUrl(m.url));
 const attached=photos.find(m=>m.url===cover)||(!cover?photos[0]:undefined);
 const url=cover||attached?.url||'';
 if(!url||url===ifeImages.ooni)return ooniNewsFilePhoto(language);
 return {url,filePhoto:false,mediaId:attached?.id,imageCaption:typeof data.imageCaption==='string'?data.imageCaption:undefined,imageCredit:typeof data.imageCredit==='string'?data.imageCredit:undefined,imageSourceUrl:safeMediaUrl(data.imageSourceUrl),imageLicenseUrl:safeMediaUrl(data.imageLicenseUrl)};
}
