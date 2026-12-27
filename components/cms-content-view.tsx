import {type CmsMedia,safeMediaUrl,sanitizeRichText,itemDescription,itemTitle,asText} from '@/lib/cms';
export function CmsRichText({html,fallback}:{html?:string;fallback?:string}){
 return html?<div className="space-y-3 leading-relaxed [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:text-xl [&_h3]:font-semibold [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:pl-4" dangerouslySetInnerHTML={{__html:sanitizeRichText(html)}}/>:<p className="whitespace-pre-wrap leading-relaxed">{fallback}</p>;
}
export function CmsMediaGallery({media}:{media?:CmsMedia[]}){
 if(!media?.length)return null;
 return <div className="grid gap-4 sm:grid-cols-2">{media.map(m=>{const url=safeMediaUrl(m.url);return url?<figure key={m.id} className="overflow-hidden rounded-xl border bg-card">{m.mime.startsWith('video/')?<video controls preload="metadata" className="w-full max-h-[420px] bg-black" src={url}/>:<img src={url} alt={m.name} loading="lazy" className="w-full max-h-[420px] object-contain"/>}<figcaption className="p-2 text-xs text-muted-foreground break-words">{m.name}</figcaption></figure>:null;})}</div>;
}
export function CmsPreview({data,richText,media,language='en'}:{data:Record<string,any>;richText:Record<string,string>;media:CmsMedia[];language?:string}){
 const cover=safeMediaUrl(data.image||data.src);
 const body=data.body?.[language]||data.textContent?.[language]||data.description?.[language]||data.bio?.[language]||itemDescription(data,language);
 const html=['body','textContent','description','bio'].map(f=>richText?.[f+'.'+language]).find(Boolean);
 const fields=['date','time','location','quarter','category','traditionalTitle','reign','dynasty','chief','landmark','refNumber','issuedBy','duration','meetingPoint','price','pricePerPerson','currency','stock','capacity','targetAmount','deadline','budget','startDate','fieldOfStudy','amountPerAward','address','hours','phone','guideName'];
 return <article className="space-y-5"><h1 className="text-3xl font-bold text-primary break-words">{itemTitle(data,language)}</h1>{cover&&<img src={cover} alt={itemTitle(data,language)} className="w-full max-h-[440px] rounded-xl object-contain bg-muted"/>}<CmsRichText html={html} fallback={body}/><dl className="grid gap-3 sm:grid-cols-2">{fields.filter(k=>typeof data[k]==='number'||asText(data[k],language)).map(k=><div key={k} className="rounded border p-3"><dt className="text-xs text-muted-foreground">{k.replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase())}</dt><dd className="font-medium break-words">{typeof data[k]==='number'?data[k].toLocaleString('en-NG'):asText(data[k],language)}</dd></div>)}</dl><CmsMediaGallery media={media}/></article>;
}
