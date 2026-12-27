# Super Admin user administration

Open **Admin → Members & roles** (also `/admin?tab=members`) as a verified Super Admin. The Members & verified accounts screen offers searchable, paginated accounts, a status filter, account details, and create/edit/delete/restore actions.

- **Add user:** enter a name and an email or international-format phone, optional quarter, role, membership status and initial password (12–128 characters). The existing OTP flow verifies contact at first sign-in; staff roles continue to require MFA. Initial passwords should be shared securely, or users can request a password reset. Never send passwords in account announcements.
- **Edit:** update contact, name, quarter, membership, role, access status, and optionally replace the password. Changing contact requires new verification. Changing access, contact, password, role or membership invalidates sessions and outstanding verification/recovery challenges.
- **Disable:** blocks sign-in, recovery, verification and membership-card validation without removing the account or the user's linked records.
- **Delete:** soft-deletes the MongoDB account, revokes access, and preserves IDs, linked records, audit history and reserved contact identifiers. Use the Deleted filter to locate an account and restore it; restoration returns it to disabled status until explicitly enabled.
- Super Admin accounts (including the signed-in administrator) cannot be edited, deleted, or created through this screen. Other administrative roles retain their existing membership moderation permissions but cannot access the full user-management API.
- The server checks permissions independently of the UI, validates and normalizes contacts, hashes passwords, checks uniqueness, rejects stale edits, and records actions in the audit log.

There are no new environment variables or storage services. The existing MongoDB, AUTH_CODE_SECRET, and configured email/SMS verification and password recovery settings still apply. Existing MongoDB accounts without the new accountStatus/authVersion fields are treated as enabled/version zero; no destructive migration is required.
