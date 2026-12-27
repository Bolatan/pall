# Event Ticketing & Management

## Access
- Community Hub → Event Ticketing & Management (`/hub/ticketing`).
- Admin → Event Ticketing & Management (`/admin/ticketing`).
- Buyers: My tickets (`/hub/ticketing?tab=my`), payment and refund history at `/hub/payments`.
- Authorised officers: SUPER_ADMIN, PALACE_ADMIN, UNION_OFFICER and CONTENT_EDITOR. Financial actions retain the existing finance-role checks; the super administrator configures commissions and records settlement.

## Operate
1. Create the event in the dedicated administration area. Regular is the main ticket allocation.
2. Add VIP or VVIP categories to that event; each has a separate price and quantity allocation. The event owner recorded in each listing is the organizer for that category. Review and approve the main event and each category in Event records & approval. The date and venue are inherited from the main event. Existing one-price festival records become Regular events without a migration.
3. Buyers select a category, quantity and Paystack/Flutterwave. Ticket purchases never request automatic recurring billing. The existing gateway must be configured; verify payment before issuing any tickets. Every admission receives a different cryptographically random code, an individual PDF and a QR code. The payment receipt links to My tickets; an additional event-ticket email is queued using the existing notification worker. No Cloudinary or additional storage is used.
4. At the venue select the event and use the camera scanner in browsers with BarcodeDetector and camera support (HTTPS); otherwise paste/type the code. Confirm each admission. Online verification rejects duplicates, wrong events, pending refunds, void tickets and late unreconciled payments. When every ticket in an order is checked in the order is fulfilled automatically.
5. Use the per-event category revenue report and paginated attendee report (CSV export of the current attendee page). The existing finance dashboard includes new event ticket sales with the configurable ticket commission and organizer balance. Commission is snapshotted at checkout, defaults to zero, and does not reclassify earlier payments. Organizer balances are released by the existing settlement controls after fulfilment; settlement remains a recorded off-platform bank transfer, not an automatic payout.
6. Ticket refunds use the existing verified provider and independent review workflow. Full remaining-order refund only, before any check-in; all affected tickets are suspended while the refund is pending and void on confirmed full refund. A checked-in order requires an exceptional manual process outside automatic refunds. No partial ticket refunds or offline admissions are supported.

## Compatibility
Existing approved, paid, unrefunded, unfulfilled event purchases may receive tickets on the buyer's My tickets view if the event is current. Historic/fulfilled purchases, late payment review and orders with partial refunds are not automatically issued new admission credentials. Existing payments and receipts stay unchanged. New MongoDB indexes are initialized with the existing database bootstrap. No new environment variables or npm dependencies. MongoDB replica-set transactions and existing payment, SMTP, APP_BASE_URL and maintenance configuration are required.

## Validation
`node scripts/test/ticketing-unit.cjs` uses isolated mocked repositories to exercise code-level issuance, role checks, admission rules and PDF output. `npm run test:integration` additionally exercises a production build, disposable local MongoDB replica set, mock gateways, PDF authorization, event categories and refund/check-in flows. Run the integration suite with PALL_TEST_MONGODB_URI targeting only a local disposable replica set.

### Calendar and administration workspace
- Public Events → Event calendar offers a month grid and list of published ticketed and community events with date/type filters and links to the relevant event.
- Admin → Event management → select event → Ticket categories & sales displays net verified collections by category and allocated capacity; check-in counts exclude void tickets. Existing attendee exports, QR validation, payments and approvals remain intact.
- The administration sidebar groups content, events, revenue, membership, moderation, operations and system settings; the server-side role checks still apply.
