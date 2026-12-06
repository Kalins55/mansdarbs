# Minutoo — release test checklist

This checklist is for the `minutoo-preview` branch only. Passing it does not certify legal compliance or make the preview suitable for real bookkeeping. Complete the legal-source review separately before public production release.

## 1. First visit and navigation
- [ ] Estonian is the default language; all visible labels and validation messages are Estonian.
- [ ] The user can understand the difference between FIE, OÜ and ettevõtluskonto without opening an external page.
- [ ] FIE, OÜ and ettevõtluskonto are presented as different legal/tax routes, not interchangeable tax settings.
- [ ] The preview is clearly marked as a test version; it does not invite users to enter real personal or company data.
- [ ] Main actions work with keyboard, touch and screen readers; focus is visible.

## 2. Local data and privacy
- [ ] Income, expense and invoice data remain in browser storage; no record payload is sent to analytics or application endpoints.
- [ ] The privacy notice explains what is stored locally, how to export it (if supported), and how to clear it.
- [ ] Clearing/resetting data requires a clear confirmation and does not silently erase records.
- [ ] No personal identification code, bank detail or tax-account credential is requested.
- [ ] Storage failure or private-browsing restrictions produce a clear message rather than pretending a record was saved.

## 3. Amounts, dates and records
- [ ] Amount inputs accept decimal comma and decimal point (for example 12,50 and 12.50).
- [ ] Empty, negative, malformed and excessively large amounts are handled explicitly.
- [ ] Displayed totals are rounded consistently to cents; calculations use numeric values, not formatted strings.
- [ ] Dates are stored and displayed consistently, including month/year boundaries.
- [ ] Editing a record updates the existing record instead of creating an accidental duplicate.
- [ ] Deleting a record requires confirmation or provides a recoverable undo.

## 4. Invoices
- [ ] Invoice number, issue date, due date, supplier and customer fields are validated.
- [ ] A non-VAT-registered user is not shown VAT as if it were automatically chargeable.
- [ ] VAT-registered users can distinguish standard, reduced, zero-rated and exempt cases; unsupported cases show a warning.
- [ ] Invoice line quantity, unit price, line total and invoice total reconcile.
- [ ] Saved invoices can be reopened and edited without losing customer or line-item data.
- [ ] Print/PDF output is readable on A4 and does not clip totals, long descriptions or footer text.
- [ ] The invoice does not claim to be an official tax document where required fields or legal treatment are not implemented.

## 5. FIE-specific checks
- [ ] Cash-basis and accrual-basis bookkeeping are explained separately.
- [ ] If accrual basis is selected, the app does not silently treat accrual totals as Form E cash-basis figures.
- [ ] Mixed-use expenses require a business-use percentage; only the business share is counted in the indicative summary.
- [ ] Every expense can be linked to a source-document reference.
- [ ] The Form E checklist says that Form E is submitted with Form A and does not imply the app submits either form.
- [ ] The social-tax calculator labels its output as an orientation estimate and shows exclusions/assumptions next to the result.
- [ ] Minimum social-tax advance exceptions are not guessed; uncertain cases are referred to MTA.

## 6. OÜ-specific guardrails
- [ ] OÜ records are clearly separated from personal records.
- [ ] The preview does not present a simple cashbook as complete OÜ accounting.
- [ ] It explains that OÜ requires accrual-based double-entry accounting and source-document retention.
- [ ] Retained profit is not described as automatically tax-free in every circumstance.
- [ ] Payroll, fringe benefits, VAT, fixed assets and annual-report duties are labelled as separate obligations.
- [ ] No TSD or annual report is represented as prepared or filed unless a complete, verified workflow exists.

## 7. Entrepreneur account guardrails
- [ ] The entrepreneur account is not described as a FIE tax regime or an OÜ substitute.
- [ ] The absence of business-expense deductions is prominent.
- [ ] The user is warned that payer-side tax can apply when services are supplied to an Estonian legal person.
- [ ] The €40,000 threshold is described with the statutory turnover/receipt context and a prompt to check special cases.
- [ ] Pension contribution choices and their effect on the applicable rate are not silently assumed.

## 8. Legal-source and date review before release
- [ ] Re-check current MTA guidance for FIE income tax, Form E, social tax, advance payments, deductible expenses and tax calendar.
- [ ] Re-check current MTA VAT rate, registration threshold, taxable turnover definition and return deadlines.
- [ ] Re-check current rules for ettevõtluskonto, including rates, pension contributions, payer-side tax and threshold.
- [ ] Re-check OÜ tax treatment, TSD deadline, accounting requirements and annual-report deadline against MTA, Riigi Teataja and RIK.
- [ ] Record the date reviewed, source URL, relevant rule and reviewer for each implemented calculation.
- [ ] Add regression tests for every tax formula and every statutory threshold boundary.
- [ ] If a source is ambiguous or conflicts with another source, disable the affected calculation until resolved.

## 9. Device and release checks
- [ ] Test current iOS Safari and Chrome on a real iPhone.
- [ ] Test Android Chrome on a real Android phone.
- [ ] Test desktop Chrome, Firefox and Safari where available.
- [ ] Test narrow screens, large text, keyboard-only navigation and reduced-motion preference.
- [ ] Confirm no console errors, broken links or missing assets.
- [ ] Confirm the production domain is not pointed at this preview branch.
- [ ] Export, reset and recovery behavior is tested before encouraging users to store important records.

## Release rule

Do not call Minutoo production-ready until the relevant checks are completed, tax calculations are independently reviewed against current official sources, and the OÜ feature claims match the accounting functionality actually implemented. A passing UI checklist alone is not legal or accounting certification.
