# Royal audience and appointment requests

The Palace audience tab (/palace?tab=audience) and Contact form (/contact#audience-request) both send real authenticated submissions to POST /api/hub/records. The private audience record is stored in MongoDB with a unique reference and pending status. Account login is required to enable tracking, protect private details and reuse existing moderation.

- Applicant: see submitted requests, status and appointment details at /hub/my.
- Authorised PALACE_ADMIN or SUPER_ADMIN: use /hub/review, filter Audience / appointment request, review and schedule or reject. Approved dates require a future half-hour slot and overlapping slots cannot be double-booked.
- Email: set PALACE_REQUEST_EMAIL to the verified, authorised recipient (not necessarily the public email). Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD and SMTP_FROM. The application notifies the configured palace recipient and acknowledges the applicant at their registered email; subsequent review updates use the existing notification workflow. Delivery state appears in the notification queue. If email is absent or unavailable, the request remains recorded for review. Submission does not confirm an official appointment.
- Verify after deployment using a test account and an authorised test recipient. Do not send trial emails to an unverified palace address.
