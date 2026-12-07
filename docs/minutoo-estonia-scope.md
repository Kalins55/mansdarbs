# Minutoo Estonia — implementation scope

Status: early preview branch. The current page is an introductory tool and local income/expense register; it is not a finished accounting product.

## Product boundary

Minutoo is the Estonia edition of the Mansdarbs project. It has its own country terminology, official links and browser-storage keys. It must not reuse Latvian VID/VSAOI/IIN calculations or display Latvian legal guidance.

Keep the production `main` branch untouched. The Estonia preview is maintained on `minutoo-estonia-preview`.

## Estonia legal forms to explain

- **Ettevõtluskonto** (entrepreneur account): simplified option for an individual with low direct business expenses. Tax is automatically withheld from amounts received; business expenses cannot be deducted. EMTA states the standard rate is 20%, increased to 22%, 24% or 26% for the relevant funded-pension contribution rates. If receipts exceed €40,000 in a calendar year, registration as an entrepreneur (FIE or OÜ) and VAT registration are required.
- **FIE** (füüsilisest isikust ettevõtja): sole proprietor. Business-related expenses may be deducted; income and social tax are assessed on annual business income. Social tax rate is 33%; advance payments and special cases require separate handling.
- **OÜ** (osaühing): private limited company. Company profit is generally taxed when distributed, not merely when earned and retained. The standard corporate income tax rate on distributed profit is 22/78. Payroll and fringe-benefit taxes are separate.

## Verified 2026 reference values

- Personal income tax rate: 22%.
- General basic exemption: €700 per month / €8,400 per year (subject to eligibility and correct application).
- Social tax rate: 33%.
- 2026 monthly base for minimum social-tax liability: €886; corresponding minimum liability: €292.38.
- Corporate income tax on distributed profit: 22/78.
- Entrepreneur-account business income tax: 20% standard, or 22% / 24% / 26% where the applicable funded-pension contribution increases the rate.

These are explanatory reference values, not a complete tax calculator. Do not present estimated tax payable until FIE, OÜ payroll/distribution and entrepreneur-account calculations are separately implemented and tested.

## User experience and privacy

- Keep the first experience simple and usable on a phone.
- Explain the three forms in plain language and avoid presenting one as universally best.
- Let users keep a basic income/expense record locally in their browser; do not send ledger data to a server by default.
- Use Estonia-specific labels and official destinations: EMTA / e-MTA and the e-Business Register (e-Äriregister), never VID / EDS.
- Keep Minutoo's local-storage keys separate from Mansdarbs keys to prevent cross-country data mixing.
- State clearly that the prototype is not an official accounting register and does not replace EMTA guidance.

## Release acceptance checks

1. Estonia preview has its own identity and correct Estonian/English content.
2. No Latvian tax rates, VID links, VSAOI/IIN calculators or Latvian registration instructions appear in the Estonia experience.
3. Legal-form explanations and every tax figure link to current official Estonian sources.
4. Any calculator is independently tested against EMTA examples or verified calculations; unsupported cases show no misleading total.
5. Income, expense and invoice data use Minutoo-only storage keys and remain local unless the user explicitly chooses otherwise.
6. Test the public preview on iPhone Safari/Chrome and Android before sharing it with the Estonia tester.

## Official sources checked 2026-12-07

- EMTA — Entrepreneur account: https://www.emta.ee/en/private-client/taxes-and-payment/taxable-income/entrepreneur-account
- EMTA — Tax rates: https://www.emta.ee/en/private-client/taxes-and-payment/declaration-income/tax-rates
- EMTA — Social tax: https://www.emta.ee/en/business-client/taxes-and-payment/income-and-social-taxes/social-tax
- Estonian Business Register: https://ariregister.rik.ee/eng
- Eesti.ee: https://www.eesti.ee/en
