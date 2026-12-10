# Neighbourhood green interface · 10 December 2026

The owner approved the soft-green reference and requested changes across the website and apps. The homepage now uses a pale-green map/grid composition, original CSS phone concept, green wordmark, clearer Find/List actions and readable copy. The mockup is explicitly labelled as a concept, not real charger inventory.

The shared Expo UI, sign-in introduction, header, cards and buttons use the same forest/sage/ivory palette. The original vector wordmark is used by public pages and the dedicated admin dashboard. New original icon artwork is provided as SVG/PNG for the Expo app and generated PWA home-screen icons; favicon and shell theme metadata match. Existing location blue and availability/error colours retain their meanings. The admin auth view, sidebar accents, panels and focus indicators are refreshed. Guides, hosting, fleet, Dubai and legal/support pages share the colour direction.

Authentication, permissions, database/RLS, discovery filters, booking, manual host-confirmed UPI, pricing and market activation are unchanged. No Supabase migration, merchant setup, role change or Claim360 change was performed. Only the existing public browser configuration was restored into ignored local environment files; no private credentials were retrieved or committed.

## Validation

TypeScript checks passed. All 56 unit/database tests and 82 desktop/mobile browser tests passed. Visual captures of homepage, app and admin were reviewed; six entry views passed overflow checks at widths 320, 390, 768 and 1440. A dashboard decorative overlap found during review was corrected. Web/static and admin builds succeeded. Expo Android/iOS bundle exports succeeded; these are not signed store builds, physical-device acceptance or store submissions. Browser workflows use mocked backend data and do not prove a real charging/payment session.

Deployment results are recorded after production verification. Existing pilot, inventory, payment and native-store launch limits remain in effect.
