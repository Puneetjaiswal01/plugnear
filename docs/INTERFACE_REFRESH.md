# Interface refresh · 10 December 2026

The new layout retains PlugNear’s original approved logo, app icon and blue/neon palette, following the owner’s correction. Original PNG/logo/icon files are reused, not recoloured or redrawn.

The homepage keeps the new map/grid composition, original CSS phone concept and clear Find/List journeys. Its mockup uses the original logo and is explicitly a concept, not real inventory. The app keeps the refreshed sign-in introduction and rounded cards with blue actions/neon selection accents. The admin dashboard, guides, fleet planner, Dubai partnership pages and PWA shell share the established branding. Existing location, availability and error colour semantics are preserved.

Authentication, database/RLS, discovery, booking, manual host-confirmed UPI, pricing and market activation are unchanged. No Supabase migration, merchant setup, role change or Claim360 change was performed. Only existing public browser configuration was restored to ignored local files; private credentials were not retrieved or committed. Native store signing/submission remains pending.

## Validation and deployment

The initial layout passed TypeScript, 56 unit/database and 82 desktop/mobile browser tests, plus web/admin builds and Android/iOS exports. Production browser checks passed 48 tests; six API-request checks could not reach the destination because Playwright’s request client did not inherit the Cloud proxy. They are being rerun with the configured proxy rather than disabling network policy or TLS. This is a test-environment connection problem, not evidence of a completed physical charging or bank/payment test. Final branding checks and deployment IDs follow below.

## Final result

Branding-restoration commit `85bf20dc1edd9acaeb3451062b7973a8169b55c1` is pushed to main. TypeScript checks, web/admin builds and Android/iOS bundle exports passed after restoration. The 54 relevant desktop/mobile browser checks were rerun locally and passed. With the configured Cloud proxy supplied to Playwright, **all 54 production browser checks passed**, including PWA offline fallback, manifest/icons, public routes, fixture-backed requests/UPI, session recovery and admin authorization. These tests use backend fixtures and are not a real physical session/bank acceptance test. The initially green layout also passed the complete 82-test suite; no booking/security logic changed.

- Website/PWA: production deployment `dpl_HYQPwZ1HZLruJyCRHUmWACdd1qjR`, READY on www.plugnear.in, app.plugnear.in and plugnear.in.
- Operations: production deployment `dpl_Fksw6hi3Y46ayE5cAZuLd8R7vnKC`, READY on admin.plugnear.in.
- [GitHub validation run 48499804760](https://github.com/Puneetjaiswal01/plugnear/actions/runs/48499804760): success for the restoration commit.
- HTTPS checks returned 200 and verified the live website/admin logo PNG bytes exactly match the original repository artwork. The replacement wordmark is absent from the homepage. PWA manifest theme is restored to #2449eb. Original native icon/logo files have no diff against the previous approved release.
- Updated captures/overflow checks passed at 320, 390, 768 and 1440 pixels for website, app, guides, fleet, Dubai and admin entry views. This is emulation, not physical-device acceptance.

The brief green/alternate-wordmark deployment is superseded. No store submission or signed native binary was produced. Operational launch gates remain as documented in FULL_LAUNCH_STATUS.md. Runtime telemetry/drains were not audited in this visual release.
