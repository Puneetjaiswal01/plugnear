# India-wide website and search visibility

PlugNear now welcomes drivers, hosts and fleets across India. Delhi-only recruitment and early-access/pilot labels were removed from the India public pages, metadata and enquiries. Original logo and blue/neon branding are unchanged. The map starts with an India overview, then searches the user's GPS location or selected map centre. It does not invent listings or guarantee a charger in every city. Dubai remains partnership-only.

The homepage title, description, social metadata and Organization/WebSite structured data identify the nationwide service and the alternate brand name “Plug Near”. An About page explains the service, founder contact, request/host/UPI flow and coverage limits. The sitemap includes it. Apex-to-www redirects preserve paths; existing form IDs and fleet URLs remain compatible. Authentication, listing approval, RLS, overlap constraints and manual UPI confirmation were not changed. Claim360 was not touched.

The deletion form now prepares an explicit email-draft link instead of automatically navigating to a mail application. Neither enquiry form silently sends email or registers a stored waitlist.

## Search findings and remaining owner access

Public web search for `site:plugnear.in "PlugNear"` returned no results. This is not a Google Search Console index report and does not establish a penalty or the exact reason for search absence. Public HTTPS checks using a Googlebot user-agent returned 200, HTML content, the correct www canonical, and no X-Robots-Tag noindex. This does not verify Google's actual crawler IP access. robots.txt permits public pages and excludes /app/ intentionally; the app exclusion is not a site-wide crawl block.

No authenticated Google browser connection was available. A Google connection card was opened for the owner. Search Console ownership, indexed/excluded-page reasons, manual actions, sitemap submission and URL inspection remain unverified until connected. No indexing request or ranking success is claimed.

After connection: inspect/add the plugnear.in property; complete Google's ownership check if needed; submit https://www.plugnear.in/sitemap.xml; inspect the homepage/About/charging discovery URLs, test live URLs and request indexing. Review reported exclusions rather than guessing. Do not use the retired sitemap-ping endpoint or promise next-day indexing.

Google's official guidance: https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl — requesting indexing requires owner/full-user access, and crawling can take days to weeks. A sitemap and metadata do not guarantee inclusion or rankings.

## Operational launch acceptance

Before advertising charging availability, confirm real approved hosts/listings, access/compatibility and at least one successful real-device request, host acceptance, direct UPI receipt confirmation and charging/support session. Browser tests use fixtures; they do not prove real inventory, SMS delivery, bank verification or physical charging. Existing payment, legal, native-store and operational limits still apply. This release changes geographic positioning and discovery presentation, not those integrations.

Build, test and deployment results follow after verification.

## Verified release result

Implementation commit `2507a01e26629e36d8ada0778849ef4283687d93` is pushed to main. TypeScript checks, static/web build, 56 unit/database tests and all 84 desktop/mobile browser tests passed. Production deployment `dpl_CDpzvsbyxinrswH1NyF5ZwEEUG3L` is READY on www.plugnear.in, app.plugnear.in and plugnear.in. All 12 targeted production browser checks passed, covering nationwide messaging/brand schema/About, canonical sitemap routes, local enquiry preparation and fixture-backed GPS/map-area discovery at desktop/mobile sizes. These are not real payment or physical charging tests.

[GitHub validation run 53141225764](https://github.com/Puneetjaiswal01/plugnear/actions/runs/53141225764) completed successfully for the implementation commit. The temporary Cloud-specific browser configs were removed. No Search Console submission, index inclusion or ranking result is claimed; Google connection remains pending.
