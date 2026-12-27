# Ile-Ife Community Hub — deployment and verification

This upgrade is deliberately not a PWA. Existing cultural content and photography remain intact. Old demonstrations are retained as previews. Real records are maintained separately in the reviewed Community Hub, not imported automatically from browser demo storage. The platform is independent: obtain the relevant palace, cultural, community and legal approvals before introducing official services, donations or public records.

## Configure a staging environment

Use a MongoDB Atlas replica set with a dedicated database, least-privilege application user, backup and TLS. Payments require MongoDB transactions. The hub creates collection indexes on the first database access. Set the following private environment variables on a staging Vercel deployment, not in public source. Secure an HTTPS custom domain or deployment URL; use the same URL for both site settings. Use Node.js 20+.

| Variable | Purpose |
| --- | --- |
| MONGODB_URI | Dedicated MongoDB connection URI |
| APP_BASE_URL | Canonical HTTPS site URL, e.g. https://your-staging-site.example |
| AUTH_CODE_SECRET | At least 32 random characters from a secret generator |
| SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM | Email OTP, recovery, status notifications and receipts; authenticated TLS SMTP |
| TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM | Optional SMS OTP and opt-in notices using E.164 numbers |
| PAYSTACK_SECRET_KEY | Paystack test/live secret |
| FLUTTERWAVE_SECRET_KEY, FLUTTERWAVE_WEBHOOK_SECRET | Flutterwave test/live secret and webhook secret hash |
| CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET | Authorized public images only; never use for restricted heritage |
| OPENAI_API_KEY, OPENAI_MODEL | Optional AI provider and supported Responses API model; search-only fallback otherwise |
| PALACE_REQUEST_EMAIL | Optional approved administrator notification recipient, not a hard-coded official address |

Bootstrap the initial administrator once, in a secure shell with the database variables and SMTP configured: set PALL_ADMIN_EMAIL, PALL_ADMIN_NAME and PALL_ADMIN_PASSWORD, then run `node scripts/bootstrap-admin.cjs`. This does not promote an existing user. Staff sign-in requires a real emailed or SMS OTP. The initial administrator must control the specified inbox. Remove the bootstrap password from the environment immediately after use.

Paystack webhook URL: `/api/hub/webhooks/paystack`. Flutterwave webhook URL: `/api/hub/webhooks/flutterwave`. Register the canonical HTTPS URLs in the provider dashboards; sign events using provider secrets. Payment state changes only after a server verification of the reference, settled amount, currency and successful provider state. A browser return alone is not proof of payment. Start in test mode. Pending reservations remain reserved when checkout initialization or payment is uncertain; reconcile manually with the provider before releasing stock. No automatic refunds or recurring card debits are implemented. Promotion plans are fixed-duration purchases; renewals are explicit.

## Acceptance tests in staging

1. Review all 15 hub sections. Create accounts, receive OTP, verify, log in, reset passwords, approve membership, verify administrator MFA and test role denial.
2. Submit and moderate an audience request, discussion, poll (attempt duplicate), restricted oral history, project, expense (different reviewer), vendor, product, tourism listing, chapter, report, scholarship, event, service, classified and award. Test unauthorized modifications; verify restricted and private records do not appear in public search or AI. Test with two accounts and reload.
3. Use Paystack and Flutterwave test checkout for a donation, levy, product and festival ticket. Test stock exhaustion and concurrent checkout. Verify callback, repeated webhooks, rejection of invalid signatures/amount/currency, verified receipt, vendor fulfilment and a purchased promotion. Inspect the database and reports.
4. Verify public media upload; test oversized and invalid files. Do not upload private documents to public Cloudinary storage. Only publicly authorised images and links are accepted. External 360-degree tours and recordings must be supplied by authorised content owners.
5. Generate and revoke a membership QR; verify as anonymous visitor. Opt in/out of notices; send a bounded manual broadcast from an approved notice, check provider acceptance and deduplication. Confirm opt-out. Test AI without and with credentials; check source links.
6. Verify finance exports and status reports; test accessibility, mobile and responsive layouts. Publish verified actual content and check source and cultural consent with administrators.
7. Review database backups, access control, data retention, privacy notices, security monitoring, payment reconciliation, spending approvals, media permissions, delivery queue capacity and hosting timeouts before production activation.

## Integration boundaries

The older site content and demonstration data are not automatically migrated. Existing legacy password hashes require password recovery; the browser-only demo accounts are not valid production credentials. Review any legacy database users and contact verification before migration. Import only verified records with consent, assign actual roles, and audit reconciliation of balances. The hub includes separate generic record forms, moderation and tracked actions, rather than custom screens for every workflow; approved authorities must provide content, real event schedules and 360° media. Scheduling is by submitted date and status, not a synchronized palace calendar. Broadcasts are manually batched and provider acceptance is not final delivery. Public image upload and approved recording/virtual-tour links are supported; private binary storage, automated refunds, recurring billing, scheduled broadcast worker, automatic reservations expiry and legacy provider migration remain follow-up work.

Provider documentation: https://paystack.com/docs/payments/verify-payments/ • https://developer.flutterwave.com/docs/transaction-verification • https://cloudinary.com/documentation/upload_images • https://www.twilio.com/docs/messaging/api/message-resource • https://platform.openai.com/docs/api-reference/responses
