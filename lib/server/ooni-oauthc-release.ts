import type {database} from './db';
import type {CmsMedia} from '@/lib/cms';
import {CHUNK_BYTES,attachmentUrl} from '@/lib/hub/media';
import cover from './seed-assets/oauthc-cover';
import meeting from './seed-assets/oauthc-meeting';
import audience from './seed-assets/oauthc-audience';

export const oauthcRelease={
  "id": "ooni-news-oauthc-doctors-strike-2026-12-29",
  "title": {
    "en": "Ooni intervenes in OAUTHC doctors’ strike, donates ₦1m to assaulted doctor, 50 bags of rice",
    "yo": "Ọọ̀ni dá sí ìjàṣẹ́ àwọn dókítà OAUTHC, ó fún dókítà tí wọ́n ròyìn pé a lù ní ₦1 mílíọ̀nù àti àpò ìrẹsì 50"
  },
  "excerpt": {
    "en": "In a statement signed by Otunba Moses Olafare, the Palace said the Ooni appealed to OAUTHC resident doctors to suspend their strike, donated ₦1 million to Dr Ogodo Chika, and presented 50 bags of rice and groundnut oil to the association. The ARD planned to consult its Congress before deciding on the strike.",
    "yo": "Nínú ìkéde tí Otunba Moses Olafare fọwọ́ sí, ààfin sọ pé Ọọ̀ni bẹ àwọn dókítà OAUTHC láti dá ìjàṣẹ́ dúró, ó fún Dókítà Ogodo Chika ní ₦1 mílíọ̀nù, àti àpò ìrẹsì 50 pẹ̀lú òróró ẹ̀pà fún ẹgbẹ́ wọn. Ẹgbẹ́ náà ṣì fẹ́ bá ìgbìmọ̀ rẹ̀ jíròrò."
  },
  "body": {
    "en": "… AS DOCTORS SET TO CALL OFF STRIKE AFTER OONI’S INTERVENTION\n\nThe Co-Chairman of the National Council of Traditional Rulers of Nigeria (NCTRN), Arole Odua; Olofin Adimula and the Natural Head of the Oduduwa race worldwide, the Ooni of Ife, Ooni Adeyeye Enitan Ogunwusi, CFR, Ojaja II, has intervened in the ongoing industrial dispute involving resident doctors at the Obafemi Awolowo University Teaching Hospitals Complex (OAUTHC), Ile-Ife, Osun State, appealing to the striking doctors to suspend their action in the interest of patients and the healthcare system.\n\nThe Ooni who is also the Permanent Chairman of the Southern Nigerian Traditional Rulers Council (SNTRC), made the appeal on Tuesday evening when he received the executive members of the Association of Resident Doctors (ARD), OAUTHC, at his palace in Ile-Ife, where he expressed concern over the incident that led to the industrial action and called for a peaceful resolution of the matter.\n\nThis was contained in a statement on Tuesday evening by the Director of Media and Public Affairs, Ooni’s Palace, Otunba Moses Olafare.\n\nAs part of his intervention and show of solidarity, the Ooni donated N1 million to the assaulted doctor, Dr Ogodo Chika, to support his recovery and welfare. He also donated 50 bags of rice and groundnut oil to members of the association as part of his support for their Yuletide celebrations.\n\nThe intervention follows an indefinite strike embarked upon by the resident doctors on Saturday, December 26, 2026, over the alleged assault of their colleague by security personnel at the teaching hospital.\n\nDr Chika, a Senior Registrar in the Department of Otorhinolaryngology and Chief Registrar in the Ear, Nose and Throat Department, was reportedly assaulted on December 24 while on duty, an incident that reportedly left him with injuries and necessitated medical attention.\n\nWhile appealing to the doctors to reconsider their position and return to work, the Ooni emphasised the importance of dialogue, understanding and peaceful engagement in resolving disputes, particularly in an institution responsible for saving lives and providing essential healthcare services.\n\nThe Ooni stressed the need for all parties to embrace a peaceful approach and ensure that the matter was addressed appropriately without compromising the welfare of healthcare workers and patients who depend on the hospital for medical attention.\n\nResponding, the President of the Association of Resident Doctors, OAUTHC, Dr Oladipo Toyyeb B., commended the Ooni for his timely intervention, concern for the welfare of the affected doctor and show of support for members of the association.\n\nHe particularly appreciated the Ooni for identifying with the doctors at a critical moment and demonstrating concern for the challenges confronting healthcare professionals.\n\nThe ARD President assured the Ooni that, following his intervention, the association would present the matter before its Congress for deliberation, expressing optimism that the industrial action would be called off after the meeting.\n\nSigned;\nOtunba Moses Olafare,\nDirector of Media & Public Affairs,\nOoni’s Palace, Ile-Ife.",
    "yo": ""
  },
  "date": "2026-12-29",
  "publisher": "Ooni’s Palace, Ile-Ife",
  "author": "Otunba Moses Olafare",
  "category": "community",
  "sourceType": "palace_release",
  "sourceLabel": "Palace press release supplied to the platform",
  "releaseSignedBy": "Otunba Moses Olafare, Director of Media & Public Affairs, Ooni’s Palace, Ile-Ife",
  "imageCaption": "Palace photographs supplied with the statement (29 December 2026)."
};
export const oauthcReleaseSlug='ooni-intervenes-in-oauthc-doctors-strike-december-2026';
const images=[
 {id:'54f2dc01-4f47-4e5e-a57f-bffb8bca7e11',name:'OAUTHC visiting delegation – group photograph.webp',base64:cover},
 {id:'54f2dc01-4f47-4e5e-a57f-bffb8bca7e12',name:'Ooni receives OAUTHC resident doctors.webp',base64:meeting},
 {id:'54f2dc01-4f47-4e5e-a57f-bffb8bca7e13',name:'Palace audience.webp',base64:audience}
];
type DB=Awaited<ReturnType<typeof database>>;
// Bundle originals only for the one-time import; all public media is read from MongoDB
// through the existing CMS access-controlled attachment route.
export async function seedOauthcReleaseMedia(db:DB,recordId:string):Promise<CmsMedia[]>{
 const media:CmsMedia[]=[];
 for(const image of images){
  const bytes=Buffer.from(image.base64,'base64'),mime='image/webp',chunks=Math.ceil(bytes.length/CHUNK_BYTES);
  if(bytes.length<12||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP')throw new Error('Invalid supplied release photograph');
  const createdAt=new Date(),file={id:image.id,name:image.name,mime,size:bytes.length,private:false,ownerId:'system',state:'ready',scope:'cms',recordId:'cms:'+recordId,chunks,createdAt};
  for(let index=0;index<chunks;index++){
   const data=bytes.subarray(index*CHUNK_BYTES,(index+1)*CHUNK_BYTES);
   await db.collection('hub_media_chunks').updateOne({fileId:image.id,index},{$setOnInsert:{fileId:image.id,index,data,size:data.length,createdAt}},{upsert:true});
  }
  await db.collection('hub_media').updateOne({id:image.id},{$setOnInsert:file},{upsert:true});
  media.push({id:image.id,name:image.name,mime,size:bytes.length,url:attachmentUrl(image.id)});
 }
 return media;
}
