# Ile-Ife theme

The independent community demonstration site now uses Ile-Ife, Osun State, as its location. This does not establish official endorsement by the Ooni or palace.

## Deployment
- Set `NEXT_PUBLIC_SITE_URL` to the actual HTTPS deployment URL (optional).
- Configure `NEXT_PUBLIC_PALACE_EMAIL`, `NEXT_PUBLIC_PALACE_SECRETARY_EMAIL`, `NEXT_PUBLIC_PALACE_PHONE`, and `NEXT_PUBLIC_PALACE_WHATSAPP` only with approved contact details. Unconfigured contact links are hidden. The external link to the Ooni's published contact page remains available.
- The existing audience request forms are previews; they do not send emails or deliver requests. No real payment, booking, donation or newsletter delivery is established by the theme changes.
- The existing authentication/session mechanisms, environment-provided MongoDB configuration, schema and existing database records are unchanged. Demo login addresses now use the reserved `@ile-ife.example` domain with the existing demo passwords. Do not expose seeded administrator credentials in a production deployment.
- Community and marketplace browser storage uses new Ile-Ife-prefixed keys, so the old location's seed data will not leak into this version. Previous browser state is not deleted or migrated. If it contains real records, review them before migrating manually.
- The chief directory and palace statements await verified records. Marketplace, event, and development entries identified as demos are not real listings, commitments, payments or events.

## Content sources
- [Osun State: Ile-Ife](https://www.osunstate.gov.ng/ile-ife/)
- [Ooni biography](https://www.oonirisa.org/biography) and [Ile-Ife](https://www.oonirisa.org/ile-ife)
- [UN-Habitat: Ile-Ife, historical quarters](https://unhabitat.org/sites/default/files/2020/09/ile-ife_print_final.pdf)
- [Smithsonian Lorenzo Dow Turner papers](https://sirismm.si.edu/EADpdfs/ACMA.06-017.pdf) (Adesoji Aderemi)
- [Ooni palace location](https://www.oonirisa.org/contact), [palace coordinates](https://www.wikidata.org/wiki/Q108931104), [museum location](https://www.wikidata.org/wiki/Q111843512)

Image credits appear in the site footer. The palace gate photograph is by BigDareLibrary (CC0); the portrait is by Leyeaa (CC BY-SA 4.0); the bronze head image is by CloudyMyst (CC BY-SA 4.0, photographed at Ilorin National Museum). Images may be cropped in the interface. The seven licensed photographs are bundled locally as optimized WebP files in `public/ife` and credited in the site footer and [asset attribution](public/ife/ATTRIBUTION.md). No official endorsement is implied.

The project retains the existing Next.js application and module routes.

## Visual identity
- Forest-green hero overlays, warm ivory backgrounds, bronze and terracotta accents, and indigo woven-stripe details inspired by Yoruba aṣọ-òkè. The original IFẸ̀ wordmark is independent branding, not a palace crest.
- The home page welcomes visitors in Yoruba and highlights the Oduduwa statue, Opa Oranmiyan, Olojo Festival (2020 photograph), OAU, and five historic quarters; the gallery captions are bilingual.
- Poppins remains the primary typeface with Noto Sans fallback; the root font size increases modestly to 103.125% of the user’s preferred default.
- Existing persisted records are not modified or reset; bundled default photographs are local for fresh seed data and static heroes.

## Royal Heritage Motion

The site uses CSS keyframes, Tailwind styling and a single viewport observer scoped to the public content container. Hero photographs drift only once (up to 3.5% zoom in 4.6 seconds), while the stationary scrims preserve contrast. Woven accents move briefly, cards and lineage nodes reveal once as they enter view, and new/filter-replaced CMS DOM nodes are observed without polling. The underlying content remains visible without JavaScript or Intersection Observer. Public controls, tab panels, gallery images and selected ticket categories have short transitions. True countdown values and verified dashboard metrics fade or move briefly on change; chart bars represent the original data and do not invent numbers. Loading placeholders contain no sample records; AI waiting indicators retain their accessible status text.

Administrative screens use no general viewport reveal; only targeted readable metric/chart transitions and standard control feedback remain. Motion respects the OS/browser reduced-motion setting, including programmatic scrolling. No animation package, new environment variable, theme change, font change, icon change or storage change is required.
