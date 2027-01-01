# Real charging session acceptance

This procedure checks the actual service, separate from fixture-based UI tests. Use real consenting participants and a reviewed physical charger. Never create sample inventory or manually set database payment/session statuses to manufacture a pass.

## Live prerequisite checks

1. The dedicated PlugNear Supabase project must be healthy and its API reachable. A static website returning 200 is insufficient. Record project health and actual acceptance results privately after verification.
2. Confirm an approved charger belongs to a verified, unblocked host whose account is confirmed. Confirm genuine site/equipment permission and review; database flags alone do not certify electrical safety.
3. Confirm the host has provided a UPI recipient and published a usable future window. The host should check their own details privately; do not place VPAs, identity evidence, bank statements or account credentials in this public repository.
4. Choose a consenting registered driver with a compatible EV and enough time to reach the site. Confirm actual access and a suitable installation with the host.

## Real workflow and evidence

- Driver: sign in, use GPS or the chosen map area, choose the real listing/window and check the quoted energy, time and amount. Submit one actual request. Record its booking reference privately.
- Host: sign in as the listing owner and accept the request. Check the driver's arrival arrangements. The driver must not travel or pay before acceptance.
- Driver: open the accepted booking's UPI checkout, verify payee and amount, and authorise the real transfer personally. Keep PINs/OTPs out of chat. Report the actual transfer reference through checkout; a screenshot or reported reference is not proof of bank credit.
- Host: independently check that money was received in their bank/UPI account. Only then use the app's receipt-confirmation action. PlugNear's current system records manual host confirmation, not independent bank verification.
- At the site: inspect compatibility/access/equipment, connect the EV safely and have the host start the session through the app. Verify the EV is actually taking charge. Metered data is not provided by this integration; record any physical evidence privately with participant consent.
- Finish: stop charging safely, then have the host complete the session. Confirm the driver sees completed status and the host-confirmed payment record. Check both participants' views and a support path if anything failed.

## Pass conditions

All prerequisites, the real UPI receipt, and actual EV charging must be evidenced. Application events (request/accept, host payment confirmation, charge:start and charge:complete) should align with participant observations. App-record completion is not independent proof of electricity delivery. No acceptance pass may be claimed merely because a database row says completed.

## Current human input needed

A real host/site and participating EV driver must be identified. Login ownership, payment authorisation, bank receipt checking, electrical/site suitability and physical charging require the actual participants. The assistant can inspect records and guide the workflow but cannot substitute invented confirmations.
