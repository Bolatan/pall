# Ilé-Ifẹ̀ Community Hub — deployment and verification

The hub is a non-PWA independent community platform. It uses **MongoDB for application data and file storage**; Cloudinary is not required or used. The original Ile-Ife imagery and Poppins typography are preserved, with the older cultural reference layouts available below the operational workspaces. Obtain community, palace, heritage, data-protection and financial approvals before launching official services.

## 1. Configure Vercel environment variables

Copy `.env.example` to a private `.env.local` for development or set these values in Vercel → Project → Settings → Environment Variables (Production and Preview as appropriate). Do not commit actual secrets. Use a staging MongoDB database and provider test keys for Preview. Deploy using Node.js 20.19+ or a supported newer runtime.

| Variable | Requirement / purpose |
| --- | --- |
| `MONGODB_URI` | Required: MongoDB Atlas connection URI for a dedicated database. The cluster must support multi-document transactions (replica set or sharded cluster). |
| `APP_BASE_URL` | Required: canonical HTTPS site URL, e.g. `https://pall-rouge.vercel.app`. Used for checkout return, password recovery and QR verification. |
| `AUTH_CODE_SECRET` | Required: strong random secret at least 32 characters, HMAC-protects OTP verification. |
| `CRON_SECRET` | Required for automated maintenance: separate random secret at least 32 characters. Vercel sends it as a Bearer token. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Required to enable email registration, email MFA, email password recovery and notifications. Default port 587 (STARTTLS); port 465 uses implicit TLS. Use a verified sending address. |
| `PAYSTACK_SECRET_KEY` | Optional: required for Paystack checkout, refunds and recurring billing. Test key first. |
| `FLUTTERWAVE_SECRET_KEY`, `FLUTTERWAVE_WEBHOOK_SECRET` | Optional: required for Flutterwave checkout/refunds and authenticated webhook verification. |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | Optional: required for SMS registration and SMS notices. Use approved sender and international phone numbers. An email-only deployment does not need these. |
| `GROQ_API_KEY`, `GROQ_MODEL` | Optional: Groq-hosted AI answers using `openai/gpt-oss-20b` by default. Create the key in the Groq Console. No OpenAI account/key is required. Without a key or if Groq is unavailable, approved public-record search still works. |
| `NEXT_PUBLIC_SITE_URL` | Optional: same site URL as APP_BASE_URL, public metadata. |
| `PALACE_REQUEST_EMAIL` | Optional: authorised administrator recipient for audience notifications. |
| `NEXT_PUBLIC_PALACE_EMAIL`, `NEXT_PUBLIC_PALACE_SECRETARY_EMAIL`, `NEXT_PUBLIC_PALACE_PHONE`, `NEXT_PUBLIC_PALACE_WHATSAPP` | Optional public contact information; set only verified, authorised details. |

Generate **separate** secrets with `openssl rand -hex 32`. No Cloudinary variables, JWT secret, AWS, Supabase or storage service credentials are needed. MongoDB indexes are initialized on first server access. Back up data and ensure the application database user has collection/index and transaction permissions. In Atlas, restrict the Network Access settings to authorised hosting egress where feasible.

### Bootstrap administrator

Run `node scripts/bootstrap-admin.cjs` in a secure shell with MONGODB_URI, PALL_ADMIN_NAME, PALL_ADMIN_EMAIL and PALL_ADMIN_PASSWORD (12–128 characters). It only creates an initial super administrator if one does not already exist; it will not silently promote an existing account. Configure email delivery before sign-in; staff MFA requires the real OTP. Remove the temporary bootstrap password immediately afterwards. Existing old browser demo accounts are not valid production credentials. Existing persistent accounts with older password hashes can use password recovery; verify historical contact ownership before approving legacy accounts.

## 2. MongoDB media

Images and PDFs up to 3 MiB, audio/video up to 30 MiB, maximum eight attachments per record. Uploads use 1 MiB chunks in `hub_media_chunks` and metadata in `hub_media`, staying below typical serverless request limits. Range responses serve media in bounded chunks. Files are accessible to their owner and authorised reviewers; non-private attachments become public or members-only only according to an approved record's access rules. Private uploads cannot be made public by editing their flag. Draft uploads unassociated for seven days are cleaned up by maintenance. Store authorised recordings and consent documentation only; do not upload sensitive records unless access is appropriate. Use MongoDB encryption at rest, backups, retention rules and an operational malware-scanning policy before accepting untrusted PDF/media at scale. Existing external links can remain as references; they are not stored assets.

## 3. Gateway setup and recurring billing

Register HTTPS webhook URLs `/api/hub/webhooks/paystack` and `/api/hub/webhooks/flutterwave` in the respective provider dashboards. Provider verification compares payment reference, amount, NGN currency and successful state. The browser return URL does not establish payment. No card details are stored.

* **Paystack:** one-time donations, dues, products, tickets, sponsorship and promotion payments; refunds and recurring plans. Create the actual monthly/quarterly/annual plan in Paystack, then enter its plan code and billing interval on a reviewed levy or promotion. The application verifies plan amount, currency and interval against the provider before checkout. Recurrence requires explicit payer consent. Paystack subscription and invoice webhooks synchronize status and verified renewal payments; users can manage and cancel future charges using Payments. Ensure the plan duration and featured listing duration align. Flutterwave currently supports one-time checkout/refunds, not automatic subscriptions.
* **Flutterwave:** checkout, provider verification and refunds. Enable partial refunds in the dashboard if required; configure webhook secret. A staff reviewer approves refunds separately from the requester. The application checks provider refund status before reducing net financial totals. Ambiguous submissions go to reconciliation instead of automatic repeat refunds; an initiated Flutterwave refund is not necessarily a completed refund.
* **Inventory:** pending checkout holds inventory; after 24 hours the worker verifies payment status and releases abandoned/failed Paystack reservations, or disables Flutterwave checkout and releases a verified unpaid reservation. Uncertain payments are intentionally retained for safety and marked for review. A late settled payment after release is flagged, never fulfilled automatically; obtain stock confirmation or approve a refund.
* Existing legacy sample money is never automatically treated as real payment. Preserve provider receipts, audit and reconcile separately before production launch.

## 4. Notifications and scheduled maintenance

The schedule in `vercel.json` is daily at 06:00 UTC (07:00 WAT) to remain compatible with daily-only plans. Schedule times represent the earliest eligible dispatch, not exact delivery on a daily scheduler. For more frequent delivery, on a plan that supports it configure a shorter Vercel cron interval or use an authorised scheduler to send a GET to `/api/hub/maintenance` with `Authorization: Bearer <CRON_SECRET>`. The super administrator can also press **Run maintenance** from Administration or Notifications. Work is bounded and resumes on subsequent runs; large audiences need more frequent runs. A lease prevents overlapping maintenance runs. Provider acceptance is not confirmed final delivery; uncertain SMTP/SMS sends require checking provider logs before retrying. Recipients must opt in; preferences and notice approval are rechecked at send time.

### Test the email service

Sign in as a Super Admin and open **Administration → Community operations → Notifications** (`/admin/operations/notifications`). In **Send test email**, enter one recipient address and press **Send test email**. The application sends its normal branded HTML email with a plain-text fallback immediately, using the existing SMTP settings; it does not activate accounts, change preferences, create a broadcast or queue a retry. A configuration indicator only confirms the SMTP variables are present, not that the credentials work.

The result distinguishes SMTP acceptance, explicit rejection/authentication failure, missing configuration and uncertain delivery. Check the destination inbox/spam folder and provider logs before repeating an uncertain send. Recent tests are private to the initiating Super Admin, retained in MongoDB for 90 days, and audited. The service permits up to five tests per administrator and twenty across the application per hourly rate-limit window. No new environment variables or email service are needed. Run `npm run test:email` for authorization, validation, MIME and history checks without sending external mail.

## 5. Migration and daily operations

Open `/hub/migration` as super administrator to preview older MongoDB collections or browser exports. Existing browser storage is preserved, not automatically read into the public site. Review selected non-demo entries, import as pending, assign to the real verified owner account and approve with authority. Import runs are deduplicated. Legacy orders, bookings and payment references become private reconciliation records and do not affect live balances. Developer sample totals are not migrated.

Use `/admin` for role management, membership approval, real server audit records, moderation, payments, broadcasts and maintenance. Original module URLs now show live MongoDB-backed workflows. The older designs remain as clearly identified references. Staff manage appointments, inventory, owner assignments, project budgets and applications in the hub. Configure verified content and actual tourism event dates before accepting bookings.

## 6. Test and release

* `npm ci`, `npm run typecheck`, `npm run build`.
* `PALL_TEST_MONGODB_URI=mongodb://127.0.0.1:27017/?replicaSet=rs0 npm run test:integration` runs against a randomly named disposable database on a local replica set, local TLS SMTP and mocked Paystack/Flutterwave/Groq endpoints. Run the build first. No real charges or external emails are sent. The script intentionally rejects remote and production database URIs.
* In a separately configured Preview deployment, run actual provider sandbox payments, webhooks (including duplicate/late events), refunds, renewals, cancellations, SMS/email recovery, Cloud-free media access, permission-denial and migration verification. Test mobile layouts with actual images and verify deployment checks. Do not switch to live keys until settlement/refund tests and security review pass.
* Operational limitations: scheduled runs are bounded, so large broadcast audiences need frequent scheduling; provider uncertainty requires manual reconciliation; external 360-degree media and verified official content must be supplied by authorised contributors. MongoDB storage does not transcode or scan uploaded recordings/PDFs. Real third-party credentials are not included.

Provider references: https://paystack.com/docs/payments/verify-payments/ • https://paystack.com/docs/payments/refunds/ • https://paystack.com/docs/payments/subscriptions/ • https://developer.flutterwave.com/docs/transaction-verification • https://developer.flutterwave.com/docs/payment-operations/refunds • https://vercel.com/docs/cron-jobs • https://www.twilio.com/docs/messaging/api/message-resource • https://console.groq.com/docs/model/openai/gpt-oss-20b • https://console.groq.com/docs/api-reference
