# Website content management

Open **Administration → Website content management** at `/admin/content`. Website editorial administration is restricted to the application's existing administrator roles (SUPER_ADMIN, PALACE_ADMIN and UNION_OFFICER). Content editors, chiefs, vendors, members and unauthenticated visitors cannot access /admin or CMS mutation APIs. Palace statements require a palace or super administrator.

## First deployment and migration

On the first CMS or public-content request, the server creates its MongoDB indexes and imports the bundled editorial content and any existing `site_content` documents into `site_cms_items`. Existing edits are preferred. Bundled samples omitted by an already-edited section are imported as archived, not silently restored to the public website. Records without a previous ID (royal lineage) receive deterministic IDs. The versioned `initial-content-v2` marker in `site_cms_control` runs a one-time backfill even on installations that completed v1. Insert-only upserts fill missing bundled records without overwriting edits or resurrecting soft-deleted content. Existing unreviewed published or scheduled samples are changed to Pending approval with history; already-reviewed records are preserved. Existing `site_content` remains intact as a migration backup, not the authoritative editor. No import of sample payments, orders, bookings, private membership information or security roles is performed: those are managed by their existing operational modules.

The sixteen sections are news, events, chiefs, palace statements, heritage, royal lineage, quarters, gallery, campaigns, development projects, scholarships, products, tours, businesses, landmarks and vendors. Empty sections have proper new-item templates. Imported sample/demo records retain an internal review flag. They are never displayed on public listings or article URLs, including for administrators browsing the public site. From Website content management, review the record, correct its content, tick the confirmation and select Published. Drafts, pending, scheduled (before due), archived and deleted items remain private; no sample can trigger announcement email. Nothing in this migration approves Hub records, sales, tickets or financial transactions.

## Editorial workflow

- Select a section and search/filter by state. Use Add item, Edit or Delete. Deletion removes an item from public listings and keeps its archived tombstone/history. Multiple editors' conflicting revision updates return a conflict instead of overwriting one another.
- Use bilingual English/Yorùbá fields, rich-text formatting (sanitized, attribute-free HTML), selection controls, repeatable lists, and the media library. The plain-text compatibility fields remain populated for older section readers.
- Review private Preview before selecting Draft, Pending approval, Scheduled, Published or Archived. Existing administrator roles can approve and publish content; this is not mandatory two-person approval.
- Schedule uses Africa/Lagos (WAT). Due items activate on CMS/public requests or the maintenance worker. The existing daily Vercel Hobby cron is retained, so without traffic or a manual run background activation may wait until the next daily run.
- Upload images up to 3 MB and videos up to 30 MB, maximum 12 attachments, using the existing MongoDB chunk upload/streaming system. Confirm media consent first. Draft/member-only/restricted attachments have server-side visibility checks. No Cloudinary or new storage provider.
- Set SEO title, description and unique slug; published detail pages at `/content/<slug>` have per-record metadata and canonical links. Unreviewed samples have no public article URL. Set Feature on homepage to show published public content in the featured section. The public directory is `/content`.
- News and palace statements can request an email on publication. Emails are queued automatically for opted-in members only, deduplicated by publication and recipient, and recheck opt-in and publication visibility before sending. No bulk email is sent for samples. The existing SMTP configuration and maintenance queue are used. Delivery is batched, not instantaneous; the CMS has a manual **Process scheduled content & emails** action, and the daily cron continues processing.

### Bulk editing

Filter a section, tick individual row checkboxes or select the whole current page (up to 20 records), then choose **Bulk edit**. Leave fields on Keep unchanged unless they should be applied to every selected item. Available fields include publication status and scheduled publication time (WAT), homepage featured status, section-specific categories, dates and urgency. Category changes keep the corresponding bilingual display labels synchronized. Sample records must be reviewed before bulk publishing or scheduling. Existing email notification settings apply on publication. Bulk archive removes content from public pages without deleting it.

Bulk requests are restricted to authorized administrators, scoped to a single section, and check the revision of every item before updating. Unchanged fields, content, author, media, SEO and URLs are preserved. The result lists updated, unchanged and failed items; review failures, refresh and select the records again. Every successful change is recorded in the CMS publication history. A batch is not an all-or-nothing transaction; valid records can succeed independently while conflicting or invalid records fail.

## Existing environment variables

`MONGODB_URI` (required); `APP_BASE_URL` or `NEXT_PUBLIC_SITE_URL` for canonical links and links in emails; `CRON_SECRET` for daily background processing; existing SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM for email. No new environment variable, paid service, or dependency.

## Verification

`npm run test:cms` (mock MongoDB for CMS lifecycle, source data templates, role policy, sanitization, queue and actual local Mongoose schema index metadata). `npm run test:ai` and ticketing tests remain separate. Full `npm run test:integration` requires a production build, dependencies and a disposable local MongoDB replica set. Never use production data for the test suite. After deployment, check record counts in the Content Management screen, publish a test draft, verify the public article and the site's favicon/AI independently, and remove or archive the test item. The application owner must verify actual SMTP and Atlas credentials in production.

## Community Hub browsing

Public Hub modules always show approved records. The former Published toggle is removed; My submissions and Manage responses link to their separate authenticated workspaces, where pending items and work in progress can still be tracked. Community articles links to the published CMS directory. The Contact and other legacy pages no longer show sample banners; their existing form redirects remain intact.

### Publishing heritage, news and local business records
- Open Admin → Website content management, choose Heritage, and add an item. Complete titles, description/body, category and language; choose access level and record consent for recordings. Upload permitted photos/videos, preview the item and publish. Only public/member-authorized published records appear; archived, pending and restricted material stays private.
- For news, format the body using the bilingual rich-text toolbar. In News images & videos choose exactly one featured attachment (photo or video); other attachments appear in the gallery.
- For Local businesses, use Manage categories to add or rename a category, then choose it from the dropdown when creating or editing a listing. Existing published listings with a category ID reflect its current name. Legacy categories can be assigned on edit.
- Marketplace editorial products remain informational. Submit and approve a live product listing under Community Hub → Marketplace for hosted checkout; checkout reserves one listing's quantity and uses the existing Paystack/Flutterwave verification and revenue ledger.
- For ticket sales, open Admin → Event Ticketing & Management. Create a Regular event, add optional VIP/VVIP tiers and use Edit & approve events to approve each record. Select an event to see sales, attendee pages and gate check-in. Event images can be supplied by URL or as a public image attachment using the record editor.

### Media library, search and the neighbourhood map
- In an item editor, confirm publication permission and choose files or drop them into the media library. Filter by filename or type. Drag the reorder handle onto another attachment, or use the Move buttons; the selected featured attachment remains the same after reordering.
- Uploaded files continue to be stored in MongoDB and are not reusable public URLs before publication. Gallery viewers can enlarge photos, play videos and move between media items with arrow keys.
- Website search (magnifying glass or Ctrl/Cmd+K) indexes relevant public CMS records, navigation, approved Hub listings and public storefronts; private/member-only and unpublished records are deliberately omitted.
- Publish a Local business or Sacred landmark with verified latitude/longitude to show a map pin on /explore. Coordinates of 0/0 mean no pin; never invent coordinates. The map uses online OpenStreetMap tiles with visible attribution; the directory and links do not require a map key.
- Storefronts group approved product listings by a public opaque seller handle. Vendor registrations remain private. A merchant can edit the registration, enter the optional explicitly public storefront name, description, category and location, check the consent box, and submit it for approval. Without an approved public profile the store uses a neutral identifier. No account IDs, private contact information or registration evidence are sent to the public store page.

## Cultural experience editor (Discover Ilé-Ifẹ̀)

The public `/discover` experience uses published, non-sample, public CMS records. No additional environment variable, collection or third-party media service is needed. New fields are optional and appear when editing existing records; save edited data normally. The public Discover page does not show members-only heritage, drafts or internal records.

- **Royal lineage:** enter verified succession order, reign, dynasty, notes and an authorised portrait. Use **Parent name** only for documented genealogy; the entered name must match exactly one published monarch. A succession entry does not imply a family relationship. Unknown, ambiguous and cyclic relationships remain independent.
- **Traditional quarters:** add profiles, an authorised photograph, and verified coordinates for the map. Leave coordinates at zero when unknown.
- **Sacred landmarks:** add a verified map query or coordinates, a panorama, documentary and/or authorised external virtual-tour URL. Select **Panorama is 360** only for an equirectangular 2:1 image; the viewer supports drag, keyboard rotation and zoom. Non-WebGL browsers or unsuitable images show the panoramic photo. External photos require CORS for spherical rendering; use the MongoDB upload for a same-origin photo.
- **Heritage:** upload oral histories, documentaries, and separate English and Yorùbá pronunciation recordings; assign each file with the media buttons and record contributor consent. Upload only recordings for which publication consent was received. MP3, WAV, OGG and M4A supported (30 MB maximum per audio file).
- **Gallery:** mark an authorised video as a documentary and select its event category; published festival and documentary media appear in Discover.
- **Development projects:** add verified impact, before and after photos, and enable Progress Known if a measured physical completion percentage is available. Budget expenditure is not a measure of physical project completion.
- **Local businesses and artisans:** use approved CMS business listings and public vendor storefront profiles; products and checkout continue to use the existing live Marketplace workflow.
- **Festival and event management:** continue managing events, programmes, categories and ticket sales in Admin → Event management. The public countdown uses the event date in Africa/Lagos (midnight for date-only events, not a claimed start time).

All uploaded media continues to use MongoDB chunk storage and the existing published-record permission checks. News attachments remain image/video-only, with a selected main media item. The site's photographs and provenance remain on the Credits page.

### Traditional quarter map locations
Edit a published quarter in Admin → Content management → Traditional quarters. Enter its address or map query, along with verified latitude and longitude. The home map and Explore map both use these fields. Ilare Quarter has a labelled reference pin for First Baptist Church on Ilare Street (7.48805, 4.55887; source: https://mapcarta.com/W1109946862, OpenStreetMap way 1109946862) only when CMS coordinates are absent or invalid. This is not an assertion of the quarter boundary or centroid. Administrator-provided coordinates take precedence. Other unknown locations remain unpinned.

### Traditional quarter profiles

The Traditional quarters section supports Iremo, Okerewe, Moore, Ilode, Ilare and Iraye. On the first CMS request after deployment, the independent `quarter-location-descriptions-v1` migration populates missing descriptions (English and Yorùbá), addresses, latitude/longitude, map queries and reference URLs in `site_cms_items`. It replaces the original generic bundled descriptions but retains authored text, valid administrator coordinates, publication statuses, author details and media. Archived/deleted records are not revived, and absent profiles are added for review. The migration is idempotent; a conflicting concurrent edit is retried on the next request rather than overwritten.

In **Admin → Website content management → Traditional quarters**, review the profile and sources and publish it if needed. Reference pins indicate mapped landmarks or approximate road/market areas, not official quarter centres or surveyed boundaries. The location/reference and historical-source fields can be edited in the CMS; replacing reference coordinates with locally verified coordinates takes precedence on the map. Only reviewed, published items are public. No new environment variable or external storage service is needed.


## Upcoming event discovery and cultural references

From **Website content management → Events & festivals**, select **Discover upcoming events** to search public web results through Tavily, Brave or Serper (in that priority order). Manual discovery is limited to five attempts per authorised administrator per fixed 60-minute UTC window. The daily maintenance job also searches once per day (06:00 UTC, approximately 07:00 WAT). No additional cron schedule or AI provider is required. Production needs at least one of `TAVILY_API_KEY` (recommended), `BRAVE_SEARCH_API_KEY` or `SERPER_API_KEY`, and scheduled scanning also requires the existing `CRON_SECRET`. Discovery shares `WEB_SEARCH_DAILY_LIMIT` (default 25 provider attempts per UTC day) with the community assistant. The legacy `GOOGLE_SEARCH_DAILY_LIMIT` is supported if the new cap is unset.

Dated candidates with Ilé-Ifẹ̀ evidence enter Pending review. Promising named events with incomplete or ambiguous dates, or a credible local affiliation but unconfirmed venue, enter the **Needs Verification** filter within Events & festivals (still Pending approval). Unknown dates stay blank; no year, date or venue is guessed. The worker runs six targeted queries spanning local news, OAU, palace/cultural organisations, tourism and event listings. It checks at most twelve promising public HTTPS source pages per scan, using bounded direct HTML retrieval, structured Event metadata and matching article excerpts (no additional paid extraction API). Pages requiring sign-in, unsupported content, inaccessible pages or private network addresses are not retrieved. No page scripts execute. The latest scan's **Source report** lists each unique source, page-check outcome, evidence excerpt and rejection/duplicate/review reason. Open the source, verify the date, venue, organiser, admission, access and any image permission, edit the record, check **Source Verified**, and publish. A dated announcement can update an untouched pending recurring-festival reminder or an automatically created incomplete candidate, retaining its ID and photo. The CMS requires Source Verified and a valid event date to publish or schedule a discovered event, including bulk updates; candidates with an unconfirmed location require a verified venue. Discovered event dates must be edited individually so the administrator can verify the source. Deleted, archived and administrator-managed records are not overwritten or resurrected by discovery. Nothing creates ticket inventory, payment requests, RSVP capacity or live events automatically. Discovery is deliberately conservative and not exhaustive. The existing daily schedule and shared search cap remain unchanged; six searches per normal scan, with fallback attempts also counted. No new environment variables are required.

A one-time idempotent MongoDB migration adds licensed contextual event photography and sixteen bilingual public-source Cultural Heritage Archive items (Oríkì, proverbs, oral history and festival traditions). Source and image credits accompany the entries. The public-reference status means editorial research, not consent for oral interviews, recordings, or restricted sacred materials. Actual recordings require documented contributor permission. Existing CMS editorial work and tombstones are preserved.


## Sourced Ilé-Ifẹ̀ marketplace catalogue

On the first CMS request after deployment, the idempotent `sourced-ife-marketplace-v1` migration inserts 29 informational records into `site_cms_items`: 9 craft/textile catalogue entries, 7 cultural tour/experience entries, and 13 local businesses. They are public, source-linked editorial records (not registered vendors, verified stock, confirmed guide schedules, or reservations). Each record can be edited, archived or deleted in **Admin → Website content management** under Marketplace products, Tours or Local businesses. Existing matches, drafts, edits, archives and deletions are preserved. No sample inventory, payments, vendor accounts or transaction records are created.

The Marketplace page displays the catalogue with category/search filters, provider enquiries, published details and address-based map links. Live stock and checkout remain in the approved Hub marketplace listings; tour reservations remain in the tourism Hub. Confirm prices, dates and access with providers before creating live Hub inventory. Business hours and contacts are public-source references; verify details before use. All new information and source metadata are editable in the CMS. No new environment variables or storage provider are required.


## Sourced palace announcements and statements

The one-time `sourced-palace-statements-v1` migration inserts six bilingual archival summaries of publicly reported palace statements (September 2025–December 2026), including named palace media officers, the primary report's publication date, and two attributed source links. These are published sourced editorial summaries, not original palace releases or newly issued decrees; no official reference numbers are invented. The public Palace → Announcements page shows the newest reported dates first, category filters and links to the reports. Palace and super administrators may edit, archive or remove records under Website content management → Palace statements. Existing matching records of any status, including deleted records, are preserved; no notification, event, ticket, or scheduled job is created, and no new environment variable is required.


## Ilé-Ifẹ̀ showcases and Palace navigation

The `ife-showcase-v1` migration inserts 25 attributed editorial references into six independent CMS sections: Agboles (6), Prominent individuals (6), Ooni in the News (3), Ooni’s Gallery (3), Isoro Priests (6) and Emese (1). Admins can extend these through Website content management. The new public directories and Palace tabs use published CMS records; existing edits, archives and tombstones are preserved. No notifications, new search providers or environment variables are required.

- Agboles are documented historical mentions, not a complete family register. Unconfirmed quarters, family heads and private details are not invented.
- Prominent individuals distinguish documented birth connection from contributions in Ilé-Ifẹ̀. No unlicensed portraits are supplied.
- News entries are dated, attributed summaries with links to original coverage, not palace releases. Gallery records use the existing licensed portrait and two credited Wikimedia Commons photographs; administrators may add authorised images/videos through the MongoDB-backed CMS.
- Isoro Priests and Emese follow the Chiefs directory layout with searchable cards and profile dialogs. Historical offices are not assertions of present officeholders; the Emese group reference is not a list of serving individuals.
- Chiefs, Isoro Priests and Emese are accessible from Palace navigation. Obaloran, Wasin and Obalaaye of Iraye are displayed in their respective Quarter cards, retaining their original CMS records and detail URLs.
- Royal showcase sections may be edited by Palace Administrators and Super Administrators; existing publication workflow remains in effect.

