# ZUNE Account — Phase 1 Security Audit
Audit date: 2026-12-09
Status: Read-only review. No production or Supabase changes made.

## Scope
Account API client, account service guard, login/security routes, recovery pages, account lifecycle and session-related contracts, UI regression tests and GitHub Actions.

## Findings and recommendations

### P1 — Verify lifecycle enforcement across all Account routes
The Account client uses Supabase sessions and a service guard. Continue to enforce active-account, removed-account and revoked-session checks at the database/RPC boundary, not only in browser navigation. A hidden page or client-side redirect is not an authorization control.

Remediation: add E2E tests for active, temporarily deactivated, permanently removed and session-revoked users across profile, privacy, security, addresses, rewards, trusted contacts and connected services.

### P2 — Storage/session consistency
The shared Supabase review found profile-banner and profile-post media policies that do not consistently call the session-validity guard. The Marketplace owns those media policies, but Account screens rely on the same identity lifecycle. Coordinate the migration with the Marketplace repository rather than duplicating policy definitions here.

### Existing security decisions
- ZUNE Admin 2FA remains OFF as previously decided; do not introduce AAL2 requirements in Account.
- Browser Account code uses the publishable key, not the service-role secret.
- Session refresh and service-availability handling are client-side conveniences; database policies remain the authoritative access boundary.

### P2 — CI least privilege
The Account service-guard workflow should declare minimal token permissions (contents: read) explicitly. Keep route/UI regression tests required for changes to security-sensitive pages.

## Required validation before merge/deployment
1. Run Account service guard and route/UI regression tests.
2. Test expired-token refresh and revoked-session denial.
3. Test account deactivation/reactivation and permanent-deletion preflight without deleting real accounts.
4. Confirm Admin identity protection remains intact.

No SQL was applied, no Edge Function was deployed, and no production data was changed during this audit.