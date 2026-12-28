# Marketplace, tourism and local business consolidation

## Public and account routes
- `/marketplace`: live products and checkout, editorial craft references, approved customer reviews, and vendor storefronts.
- `/directory`: approved local services and published CMS business references, shared search and categories.
- `/tourism`: live tour bookings, guide enquiries, published tour references, landmark media and full-screen digital tours.
- `/vendor/dashboard`: owner-only applications, listings, inventory, guide/tour profiles, personal itineraries, enquiries, sales/fulfilment, promotions, earnings/settlements and purchase reviews/receipts.
- `/admin/operations/{marketplace,directories,tourism}`: existing permission-scoped moderation and CMS categories/reference management via Website content management.
- Existing `/hub/marketplace`, `/hub/tourism` and `/hub/directories` redirect to consolidated routes. API modules, kinds, record references and payment callback routes remain stable.

## Data and migration
No destructive migration, database rename or deletion is required. The live Hub collections remain authoritative for vendor identity, inventory, booking capacity, approvals and transactions. CMS remains authoritative for editorial references and immersive heritage content; its reference prices/stock must never become live checkout data. Existing legacy documents, media, invoices, payment/settlement records and approvals are preserved. Previously saved browser/legacy data remains available through the administrator's existing verified migration tool. Never import unverified historical money as a live paid transaction.

To avoid a duplicate public card when a CMS reference and a live record represent the same listing, edit the CMS item's **Matching live listing (optional)** field. Only the correct kind of approved public record can be linked. No fuzzy or automatic merges are performed. Product/tour/business references linked to a visible live listing remain available through the listing's reference link and original article URL; landmarks retain their rich CMS presentation. If the live record stops being published, the editorial record remains available according to its own publication status. Administrators can remove the link without changing either record's ID or history.

The shared category store is `site_business_categories`. Existing Hub labels are mapped where known, and non-duplicate custom legacy admin options are seeded using stable IDs. The old category API adapts to the shared list. The old data and labels are not erased.

Inventory, fulfilment, commissions, provider verification, refunds and approval notifications use the pre-existing APIs and authorization rules. Seller view cannot expose another seller's orders, act as a finance reviewer, or bypass approval. No new credentials, cron jobs, PWA or storage service.

## Verification
Run `npm run test:commerce`, the existing unit tests, `npm run typecheck`, and `npm run build`. For true end-to-end checks, use `npm run test:integration` with the documented disposable local MongoDB replica set and mock SMTP/payment providers. Do not run the integration test against production.
