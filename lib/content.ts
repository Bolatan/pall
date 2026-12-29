// Legacy page readers use these arrays; the CMS seeds MongoDB and hydrates public readers.
import * as d from '@/lib/data';
import * as c from '@/lib/community-store';
import * as m from '@/lib/marketplace-store';
export const sections:Record<string,any[]> = {
 newsItems:c.initialNewsItems,eventItems:c.initialEventItems,chiefs:c.initialChiefs,
 palaceDepartments:d.palaceDepartments,isoroPriests:d.isoroPriests,emese:d.emese,agboles:d.agboles,prominentPeople:d.prominentPeople,ooniNews:d.ooniNews,ooniGallery:d.ooniGallery,
 palaceStatements:d.palaceStatements,heritageItems:d.heritageItems,royalLineage:d.royalLineage,quarters:d.quarters,galleryItems:d.galleryItems,
 campaigns:d.campaigns,developmentProjects:d.developmentProjects,scholarshipRecords:d.scholarshipRecords,
 products:m.initialProducts,tours:m.initialTours,businesses:m.initialLocalBusinesses,landmarks:m.initialSacredLandmarks,vendors:m.initialVendors,
};
// Keep server seed snapshots independent of the browser's mutable compatibility arrays.
export const contentSeeds:Record<string,any[]> = Object.fromEntries(Object.entries(sections).map(([k,v])=>[k,structuredClone(v).map((x:any)=>({...x,id:x.id||'lineage-'+x.order}))]));
export const editorRoles = ['SUPER_ADMIN','PALACE_ADMIN','UNION_OFFICER'] as const;
export const isContentAdmin=(role?:string)=>editorRoles.some(r=>r===role);
