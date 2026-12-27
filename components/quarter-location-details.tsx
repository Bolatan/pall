import {cmsMapLocation} from '@/lib/explore-map';
import {safeMediaUrl} from '@/lib/cms';
import {MapPin} from '@/components/icons';
export function QuarterLocationDetails({data,language='en'}:{data:Record<string,any>;language?:string}){
 const point=cmsMapLocation('quarters',data,language);
 const hasPin=point.latitude!==null&&point.longitude!==null;
 const mapSource=point.referenceSource;
 const descriptionSource=safeMediaUrl(data.descriptionSource);
 return <div className="mt-3 space-y-2 text-xs text-muted-foreground border-t pt-3">
  {point.address&&<p className="flex items-start gap-1.5"><MapPin className="h-4 w-4 shrink-0 text-primary"/>{point.address}</p>}
  {hasPin&&<><p className="tabular-nums">{point.latitude?.toFixed(5)}, {point.longitude?.toFixed(5)}</p>{point.referenceNote&&<p>{point.referenceNote}</p>}<a className="culture-link" href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(point.latitude+','+point.longitude)} target="_blank" rel="noopener noreferrer">View {point.referenceNote?'reference pin':'location'} on map</a></>}
  {(mapSource||descriptionSource)&&<div className="flex flex-wrap gap-x-3 gap-y-1">{mapSource&&<a className="underline" href={mapSource} target="_blank" rel="noopener noreferrer">Map source</a>}{descriptionSource&&<a className="underline" href={descriptionSource} target="_blank" rel="noopener noreferrer">Historical reference</a>}</div>}
 </div>;
}
