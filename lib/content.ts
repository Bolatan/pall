// Website content that admins edit. The bundled arrays seed MongoDB once; afterwards MongoDB wins.
import * as d from '@/lib/data';
import * as c from '@/lib/community-store';
import * as m from '@/lib/marketplace-store';
const all: Record<string, unknown> = {
  newsItems: c.initialNewsItems, eventItems: c.initialEventItems, heritageItems: d.heritageItems,
  royalLineage: d.royalLineage, quarters: d.quarters, galleryItems: d.galleryItems,
  campaigns: d.campaigns, developmentProjects: d.developmentProjects, scholarshipRecords: d.scholarshipRecords,
  products: m.initialProducts, tours: m.initialTours, businesses: m.initialLocalBusinesses,
  landmarks: m.initialSacredLandmarks, vendors: m.initialVendors,
};
export const sections = Object.fromEntries(Object.entries(all).filter(([, v]) => Array.isArray(v) && v.length)) as Record<string, any[]>;
export const editorRoles = ['SUPER_ADMIN', 'PALACE_ADMIN', 'UNION_OFFICER', 'CONTENT_EDITOR'];
