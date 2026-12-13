# Minutoo — Eesti

Minutoo is an early, mobile-first Estonia preview in the Mansdarbs project family. It is a simple starting point for people doing independent work and small services.

## Current preview

- Estonian-first interface with Estonian, English and Latvian language options; the selected language is shared between the start page and the main app.
- A separate introductory page links each business-form choice to its matching explanation in the main preview.
- Plain-language introduction to three common forms: ettevõtluskonto, FIE and OÜ.
- Local income and expense register with date, description, totals, CSV export and in-place editing of existing records.
- Portable JSON backup and restore, with format checks and confirmation before replacing existing records.
- A clear-all control lets users delete all local ledger entries after a confirmation prompt.
- Records are stored in the browser on the user's device under a Minutoo-specific storage key.
- Includes an installable web-app manifest and a service worker that caches the app shell for repeat visits and offline opening after the first successful load. External official websites are not cached.
- Includes a general FIE checklist for Form E annual filing and 2026 quarterly advance social tax dates, with exceptions noted and direct EMTA source links.
- No account is required and ledger data is not sent to the server.
- Links to the Estonian Tax and Customs Board (EMTA), Business Register and Eesti.ee.

## Separate Minutoo deployment

Minutoo is prepared for its own Cloudflare Pages project. It is not publicly deployed yet; the Mansdarbs production site remains separate and unchanged.

In Cloudflare Pages, connect this repository and configure the project as follows:

- Production branch: `minutoo-estonia-preview`
- Root directory: `minutoo`
- Build command: `node build.mjs`
- Build output directory: `dist` (also declared in `minutoo/wrangler.toml`)
- Build system: no framework / no dependency installation required

The build creates a self-contained site: the language-aware start page at `/` and the main app at `/app/`. It also copies the app's manifest, icon and service worker into `/app/`, so the installable app and offline shell stay within their own scope. The start-page business-form links are rewritten to the bundled app route.

Deployment is complete only after the Pages project has been created, its first build has succeeded, and the domain is attached and verified. Then attach `minutoo.ee` (or the chosen Minutoo domain) in that project's Custom domains settings. Do not change the existing Mansdarbs Pages project or its production branch.

To build locally from the repository root, run `node minutoo/build.mjs`; the deployable output is `minutoo/dist`.

## First tester pilot

The Estonian-language invitation, 10-minute test script and honest product boundaries are in [the Minutoo pilot kit](docs/minutoo-estonia-pilot-kit-et.md). It is intended for a small 5–10 person usability pilot, not as a claim of market validation.

## Privacy-first usage measurement

No analytics or click tracking is currently enabled. The planned limits for any future aggregate-only feature counters are documented in [the privacy-first measurement policy](docs/privacy-first-usage-measurement.md). Do not add tracking until the endpoint, storage, retention and network-metadata handling have been reviewed and tested. Ledger entries must remain local to the user's browser.

## Important limits

This preview does not calculate taxes, prepare official declarations, or replace accounting software. It is not an official register or tax advice. Users must verify their situation and current requirements with EMTA.

The entrepreneur account is not suitable for every activity: business expenses cannot be deducted from receipts paid into it. The tax rate depends on the applicable funded-pension contribution. FIE and OÜ have different reporting and tax obligations; the short descriptions on the page are introductory only.

## Development boundaries

- This branch is for Estonia only. Do not copy Latvian VID, VSAOI or IIN rules into this edition.
- Keep the production `main` branch untouched while developing Minutoo.
- Keep all Minutoo browser storage keys separate from Mansdarbs.
- Do not add a tax calculator until each calculation is based on current official Estonian rules and independently tested.
- Do not present this prototype as a finished accounting product.

## Official sources

- [EMTA — Entrepreneur account](https://www.emta.ee/en/private-client/taxes-and-payment/taxable-income/entrepreneur-account)
- [EMTA — Tax rates](https://www.emta.ee/en/private-client/taxes-and-payment/declaration-income/tax-rates)
- [EMTA — Social tax](https://www.emta.ee/en/business-client/taxes-and-payment/income-and-social-taxes/social-tax)
- [Estonian Business Register](https://ariregister.rik.ee/eng)
- [Eesti.ee](https://www.eesti.ee/en)

Last reviewed: 7 December 2026.
