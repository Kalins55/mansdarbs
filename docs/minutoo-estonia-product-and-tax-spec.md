# Minutoo — Estonian product and compliance specification

## Product direction

Minutoo is the Estonian sibling of Mansdarbs, not a translation-only fork. Keep the shared product principles and UX patterns while implementing Estonian legal, tax, accounting, terminology and reporting rules independently.

### Shared product principles

- Explain the next step in plain language before asking the user to understand tax terminology.
- Support a first-time entrepreneur and an already operating small business from the same home screen.
- Allow exploration without an account. Keep bookkeeping records in browser storage by default; do not transmit private records to the server unless the user deliberately invokes a clearly explained feature.
- Make the interface mobile-first, vertically navigable, calm and accessible.
- Support income and expense records, receipts/source-document references, invoice creation, saved invoices and editing, period summaries, calculators and reminders.
- Provide transparent explanations, source links, and warnings when a calculation is incomplete. Never display an invented tax result.
- Keep the product free in the initial public-testing phase. Do not insert advertising or artificial feature locks.
- Build Latvian Mansdarbs and Estonian Minutoo together on a shared product foundation, but keep jurisdiction-specific logic separated.

## Estonian user journeys

1. **I am thinking about starting:** explain the difference between FIE and OÜ, registration routes, liability and the recurring obligations. Do not imply that one legal form is always best.
2. **I am a FIE:** activity profile, cash/accrual bookkeeping choice, income and paid-expense records, deductible-business-use proportion, invoice register, Form E annual preparation checklist, social-tax advance reminders, VAT threshold monitor.
3. **I run an OÜ:** company-only ledger, source documents, double-entry accounting roadmap, VAT and payroll reminders, TSD workflow, fixed assets, annual-report preparation checklist and retained correction history.
4. **I am unsure:** guided questions should identify the user's situation and explain what must be confirmed with Maksu- ja Tolliamet (MTA) or a qualified accountant.

## Legal and tax baseline — 2026

This is a product implementation baseline, not a substitute for checking the consolidated legislation and official MTA guidance before every release.


### Entrepreneur account (ettevõtluskonto)

- Include this as a distinct route in the start-up guide, not as a FIE tax regime. It is a simplified personal account product currently available through LHV.
- Business income tax is generally 20% of receipts; where the person has joined the funded pension, the rate increases to 22%, 24% or 26% according to the selected 2%, 4% or 6% contribution.
- No business expense deductions or personal tax deductions are available against receipts taxed through the entrepreneur account.
- If receipts exceed €40,000 per calendar year, the person must register as an entrepreneur (FIE or OÜ) and assess VAT registration.
- Assess suitability carefully: low-cost services and self-produced goods with low material costs may fit; businesses with significant materials, stock or other direct expenses may not.
- When the account holder provides services to an Estonian legal person, the payer may incur an additional 22/78 income-tax liability. The user must tell the payer that the entrepreneur account is being used. Do not market the account as a universal substitute for FIE/OÜ.
- Source: MTA entrepreneur account guide: https://www.emta.ee/en/private-client/taxes-and-payment/taxable-income/entrepreneur-account

### FIE

- FIE is a natural person conducting business and is not a separate legal person. The FIE is responsible for business obligations with their own assets. Explain this prominently in the FIE/OÜ comparison.
- A FIE may use cash-basis or accrual-basis accounting, but business income taxation and Form E are based on cash accounting. If accrual accounting is used, Form E figures must be adjusted to cash basis.
- Business income and deductible expenses are generally recognised in the year money is received or paid. Expenses must be documented and related to business; where an item is mixed-use, only the business-use share is deductible.
- FIE declares business income on Form E together with the natural person's Form A, normally by 30 April of the following year. The return is required even if there was no business income or activity.
- 2026 personal income-tax rate: 22%. General basic exemption: €700 per month / €8,400 per year. Do not calculate a definitive FIE income-tax liability from business profit alone: Form E is combined with Form A and personal deductions/other income.
- Social tax rate: 33%. The annual FIE social-tax obligation is calculated from business income after permitted expenses; the tax base is calculated by dividing the relevant net business income by 1.33. Actual liability is subject to statutory minimums/maximums, periods of activity, social tax paid by employer/state, pension and other statutory exceptions.
- 2026 FIE social-tax advance payments: generally four times per year. MTA's 2026 calendar lists 16 March, 15 June, 15 September and 15 December. The 2026 quarterly minimum advance is €877.14 (monthly rate €886 × 3 × 33%). Eligibility exceptions must be asked/handled rather than silently assumed.
- FIE income-tax advance payments may be due 15 September and 15 December based on prior-year business income. The first business tax period is exempt; no advance is due where an instalment does not exceed €300, among other exceptions. Do not assume every FIE owes it.
- Expense capture should include date paid, supplier, description, gross amount, business-use share, payment method and source-document reference. For Form E, totals need cash-basis treatment and VAT-inclusive values as required by MTA.

### VAT

- Registration obligation generally arises when the relevant supply taking place in Estonia exceeds €40,000 from the beginning of the calendar year. Special transactions and EU cross-border situations require separate prompts.
- Standard VAT rate is 24% from 1 July 2025. Reduced rates and exemptions exist; never force 24% onto every invoice.
- VAT returns (KMD) and, where required, KMD INF are generally filed by the 20th day of the following month. The app should distinguish a VAT-registered user from a non-registered user and should never add VAT by default for an unregistered person.
- Track the statutory turnover definition, not simply all cash received. Let users flag potentially excluded or special transactions and clearly show when professional/MTA confirmation is needed.

### OÜ

- OÜ is a separate legal person. Keep company transactions separate from the owner's personal transactions.
- Estonia generally taxes company profit when it is distributed, rather than when earned and retained. The standard corporate income-tax calculation on net distributed profit is 22/78. This does not make all payments tax-free: fringe benefits, gifts, entertainment, non-business expenses and other taxable distributions can trigger tax.
- Taxable payments and payroll declarations may require monthly TSD filing by the 10th of the following month. Payroll and employment rules need their own module and should not be approximated as FIE tax.
- Accounting must document business transactions, preserve source documents and maintain appropriate journals/ledgers. OÜ needs accrual-based, double-entry accounting; a simple FIE cashbook is not an adequate OÜ accounting system.
- Annual report is submitted to the e-Business Register within six months after the financial year ends, including dormant/no-activity companies. The required report detail depends on company size/category. Micro and small entities may qualify for abridged reporting under the Accounting Act.
- Annual-report preparation is distinct from MTA tax declarations. Never imply that filing one fulfils the other.

## Implementation plan

### Phase 1 — public exploration preview
- Estonian-language home, navigation, responsive layout and privacy notice.
- Browser-local income/expense demo with decimal-comma input.
- Invoice preview and print-to-PDF workflow.
- FIE social-tax orientation calculator with explicit omissions and no definitive income-tax output.
- 2026 FIE due-date reference and VAT threshold/rate information.
- OÜ obligations overview and annual-report reminder.
- Visible official MTA and RIK source links.
- Clearly label the build as a test preview, not production accounting software.

### Phase 2 — FIE bookkeeping parity
- Industry/activity profiles and tailored first-entry categories.
- Cash/accrual preference with a clear Form E cash-basis reconciliation.
- Editable saved invoices, invoice numbering, customer details, payment status and credit-note workflow.
- Receipts/source-document references, exportable journal and yearly/quarterly summaries.
- VAT threshold tracker using the legal turnover definition, with special-transaction warnings.
- Personal tax context questions only where needed; explain Form A + Form E interaction.
- FIE calendar reminders and a Form E preparation checklist, not automatic filing.

### Phase 3 — OÜ accounting
- Separate company profile and data namespace.
- Double-entry ledger, chart of accounts, source-document links, correction/audit trail and period close.
- VAT, payroll/TSD, fixed assets and depreciation with verified Estonian rules.
- Annual-report preparation/export mapped to current e-Business Register taxonomy.
- Company access roles, backups and recovery plan before real client data is encouraged.

### Phase 4 — safety, release and maintenance
- Review consolidated Riigi Teataja legislation and current MTA/RIK guidance before each tax-year release.
- Automated tests for tax formulas, threshold boundaries, dates, decimal comma/point parsing and VAT invoice cases.
- Manual tests on iOS Safari/Chrome and Android Chrome.
- Data export, delete/reset, privacy and security review.
- Do not market the app as a complete accounting system until OÜ ledger, document retention, audit trail and required legal workflows are implemented and reviewed.

## Official references

- MTA — FIE income tax and Form E: https://www.emta.ee/en/business-client/registration-business/businesses/self-employed-persons/income-tax
- MTA — FIE social tax: https://www.emta.ee/en/business-client/registration-business/businesses/self-employed-persons/social-tax
- MTA — FIE advance social-tax payments: https://www.emta.ee/en/business-client/registration-business/businesses/self-employed-persons/payment-advance-payments-social-tax
- MTA — FIE tax calendar: https://www.emta.ee/en/business-client/registration-business/businesses/self-employed-persons/self-employed-persons-tax-calendar
- MTA — deductible FIE expenses: https://www.emta.ee/en/business-client/registration-business/businesses/self-employed-persons/deduction-expenses-and-limitations-thereon
- MTA — FIE accounting: https://www.emta.ee/en/business-client/registration-business/businesses/self-employed-persons/self-employed-person-and-accounting
- MTA — tax rates: https://www.emta.ee/en/business-client/taxes-and-payment/income-and-social-taxes/tax-rates
- MTA — VAT rates: https://www.emta.ee/en/business-client/taxes-and-payment/value-added-tax/vat-rates-and-supply-exempt-tax
- MTA — VAT registration: https://www.emta.ee/en/business-client/taxes-and-payment/value-added-tax/registration-vat-payer/e-mta
- MTA — VAT returns: https://www.emta.ee/en/business-client/taxes-and-payment/value-added-tax/filing-vat-returns-and-reports
- MTA — corporate and income taxation: https://www.emta.ee/en/business-client/taxes-and-payment/income-and-social-taxes
- RIK — annual reports: https://www.rik.ee/en/e-business-register/annual-report
- Riigi Teataja — Accounting Act: https://www.riigiteataja.ee/en/akt/522012025001
