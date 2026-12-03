# Acceptance verification

## Submission bug fix — 3 December 2026

Reproduced the reported failure in a cross-site iframe: username login succeeded but the SameSite=Lax cookie was unavailable on submission, yielding “Your session has ended” instead of confirmation. Direct top-level submission passed. Secure HttpOnly SameSite=None partitioned cookies now retain the participant session inside an embedded preview, with CSRF middleware unchanged and matching logout attributes.

Confirmation now follows the saved report immediately instead of waiting for statistics refresh. A synchronous in-flight guard prevents concurrent submissions; retries retain the existing UUID for database idempotency. Added automated regression coverage for cookie attributes, incomplete reports, immediate confirmation during a stalled statistics refresh, simultaneous submissions, and retry identifiers.

All 30 automated tests passed. Chromium verified full username-to-confirmation journeys at mobile 390 × 844 inside a cross-site iframe and desktop 1280 × 1800 directly. Confirmation showed Building G, Dryer / D2(R) / Clothes remained wet on mobile and Washing machine / W6(L) / custom problem text on desktop, with real Tbilisi submission times and the no-inspection-or-repair-guarantee notice. The mobile test deliberately discarded a successful submission response, then retried; both requests matched and the recorded all-time total remained exactly one. Empty reports and empty custom descriptions made no submission requests; logout worked. No runtime errors or horizontal overflow were observed. Test participants are identifiable by the `journey.` prefix and original immutable report history is preserved. Changes have not been published.

## Usability improvements — 3 December 2026

Preserved the current design, building/machine/problem values, username rules, durable report storage, statistics, and navigation. Added name/username guidance compatible with existing validation, distinct washer/dryer accents and full equipment labels, a selected-equipment indicator, and a live summary immediately above submission. Confirmation identifies the simulated campus-study report and explains that documenting problems does not guarantee inspection or repair.

All 24 automated tests passed. Chromium verified username login, empty-form/custom-description validation, machine-type resets, building and problem corrections reflected in the summary, and a real saved Building G / Dryer / D2(R) / Clothes remained wet report. Reload preserved the participant session and statistics remained accessible. No runtime errors or horizontal overflow at 320 × 740, 390 × 844, 1009 × 876, and 1280 × 1800. Preview build was OK. The test report is recorded under the identifiable `usability.check.dec03` participant; immutable history was not deleted. These usability updates have not been published.

## Updated form verification — 21 November 2026

Chromium checks at 523 × 876 and 1280 × 1800 passed: Building F / Dryer / D2(R) / Clothes remained wet, Building G / Washer / W6(L) / multiline custom description, empty-form validation, empty custom-description validation, machine-type resets, Back navigation, and Back to start clearing selections. Confirmations displayed the building, type, position-labelled ID, selected problem or custom text, and submission timestamp. No horizontal overflow or browser runtime errors were detected. All 18 automated tests passed; the latest preview build was OK. These changes have not been published.

## Original prototype verification

Tested on 21 November 2026 with Chromium at 390 × 844, 320 × 740, and desktop 1280 × 1800.

- Start → Report a Problem → Dryer → D2 → Clothes remained wet → Submit report reaches confirmation.
- Confirmation preserves Dryer, D2, Clothes remained wet, and a real submission timestamp displayed with seconds and time zone.
- Empty submission stays on the form and shows selection errors.
- Machine and issue start empty; choosing Dryer does not preselect D2 or an issue.
- Switching machine type clears machine and issue to prevent incompatible selections.
- Back and Back to start navigate within exactly three screens; restarting clears the simulated report.
- No horizontal overflow at either tested phone width.
- Browser reported no runtime errors; all nine automated tests passed.
- No accounts, persistence, machine statuses, report browsing, maintenance promises, or other excluded features are implemented.

No acceptance deviations found. The automated browser check initially used an incomplete accessible label for the machine selector; correcting the test selector allowed the complete flow to pass without changing application behavior.

The frozen facilitator script is not displayed in the interface. Human discovery and the 90-second usability criterion remain for participant testing; automated checks do not establish a human usability pass.

Publication requested for https://screenshot-to-scene-3966.lovable.app. Deployment completion has not been verified.