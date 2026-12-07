# Minutoo — Estonia implementation and launch checklist

Status: implementation reference for the isolated `minutoo-estonia-preview` branch. This is not a launch approval and must not be presented as a completed Estonian tax calculator.

## Product boundary

- Product name: **Minutoo**; Estonian-facing name and copy should use natural Estonian terminology.
- Target domain: `minutoo.ee`.
- Keep the Estonian product separate from the Latvian Mansdarbs production branch (`main`). Do not merge Estonian tax rules into Mansdarbs.
- Reuse the shared technical foundation only where the underlying legal and accounting behaviour is genuinely the same.
- User income, expenses and invoices should remain in the user's browser by default. Do not send financial records to analytics or a funding catalogue.
- Do not publish this preview as a finished product until the checklist below has been tested.

## 2026 Estonia tax reference — verified against EMTA

These are implementation reference values, not a complete tax calculation specification. Recheck official EMTA guidance before each tax-year release.

### Individual / FIE

- Personal income tax rate: **22%** for 2026.
- General basic exemption: **€700/month (€8,400/year)** in 2026; for a person at pensionable age, **€776/month (€9,312/year)**.
- Social tax rate: **33%**.
- EMTA's 2026 advance-payment page states a monthly base rate of **€886** and a quarterly advance payment of **€877.14**. The published 2026 annual maximum-liability calculation separately uses **€886 for 3 months and €946 for 9 months**. The final annual calculation must therefore use the applicable period-specific bases, not assume €886 for all 12 months.
- FIE social-tax advance payments are ordinarily due by 16 March (Q1), 15 June (Q2), 15 September (Q3) and 15 December (Q4), subject to statutory exemptions and proportional cases. The advance-payment amount and annual final liability must be modelled as separate calculations.
- FIE social tax is finally calculated annually from business income after eligible business deductions. EMTA describes the calculation base as business income after deductions divided by **1.33**, with a 33% rate and statutory minimum/maximum limits; do not model it as a simple flat 33% of turnover.
- EMTA's 2026 page states a maximum annual FIE social-tax liability of **€36,867.60**, using the period split above. The final additional amount, if any, is payable by **1 October** after the annual Form E calculation.
- The FIE model must account for periods of activity, social tax paid by an employer or the state, statutory exemptions, sick-leave periods, and the annual minimum/maximum rules before displaying a final liability. Do not apply a blanket €292.38 monthly charge without checking those conditions.
- FIE declares business income on **Form E** together with the natural person's **Form A**, generally by **30 April** of the following year.
- FIE business income is cash-based for tax accounting. Business-related expenses may be deducted when legally eligible.
- Advance income-tax payments may also apply based on the previous year's taxable business income; the rules and exceptions need their own tested implementation.

### Entrepreneur account (ettevõtluskonto)

- It is a simplified natural-person route currently provided through **LHV Bank**.
- Business income tax is generally **20% of gross receipts**; the rate becomes **22%, 24% or 26%** for a person who has joined the funded pension at a 2%, 4% or 6% contribution rate.
- Business expenses cannot be deducted from entrepreneur-account receipts.
- This is not interchangeable with FIE or OÜ. Warn users whose activity has significant material/acquisition costs or whose customer is a company about the limitations and additional tax consequences.
- The €40,000 annual threshold has registration consequences; show the correct Estonian registration guidance rather than treating the account as an unlimited substitute for FIE/OÜ.

### OÜ

- Corporate income tax is generally triggered when profit is distributed or on other taxable payments/expenses, not merely when profit is earned and retained.
- Distributed profit: **22/78** of the net distribution.
- Payroll is a separate calculation with employer social tax and employee-side withholdings. Do not treat OÜ profit tax as the employee/payroll tax calculator.
- OÜ requires accounting and an annual report to the Business Register. Monthly TSD/KMD obligations apply where relevant.

### VAT (käibemaks)

- Standard VAT rate: **24%** from 1 July 2025.
- General registration threshold: **€40,000** of qualifying supply with place of supply in Estonia from the beginning of the calendar year.
- The threshold is not simply all cash received: qualifying supply rules, exemptions, fixed-asset transfers and cross-border transactions require separate handling.
- VAT returns (KMD) are generally monthly for VAT-registered persons. Invoice rates must be selected by transaction and applicable law; do not hard-code 24% for every transaction.

## Official sources

- EMTA — 2026 tax rates: https://www.emta.ee/en/private-client/taxes-and-payment/declaration-income/tax-rates
- EMTA — entrepreneur account: https://www.emta.ee/en/private-client/taxes-and-payment/taxable-income/entrepreneur-account
- EMTA — FIE social tax: https://www.emta.ee/en/business-client/registration-business/businesses/self-employed-persons/social-tax
- EMTA — FIE advance social-tax payments: https://www.emta.ee/en/business-client/registration-business/businesses/self-employed-persons/payment-advance-payments-social-tax
- EMTA — FIE income tax: https://www.emta.ee/en/business-client/registration-business/businesses/self-employed-persons/income-tax
- EMTA — VAT rates: https://www.emta.ee/en/business-client/taxes-and-payment/value-added-tax/vat-rates-and-supply-exempt-tax/standard-vat-rate
- EMTA — VAT registration threshold: https://www.emta.ee/en/business-client/taxes-and-payment/value-added-tax/registration-vat-payer/threshold-calculation-1-january-2025

## Required implementation before public launch

- [ ] Replace Latvian page metadata, canonical URL, social metadata, visible copy and navigation with Minutoo / Estonian content.
- [ ] Audit every visible label, select option, placeholder, validation message, invoice field and error state for Latvian leftovers.
- [ ] Build three clearly separate paths: ettevõtluskonto, FIE and OÜ. Do not collapse them into one generic self-employed profile.
- [ ] Implement Estonia-specific FIE income-tax and social-tax calculations, advance-payment calendar and Form A/E annual workflow.
- [ ] Implement entrepreneur-account gross-receipt taxation, pension contribution variants and no-expense-deduction warning.
- [ ] Implement OÜ accounting/tax boundaries and payroll separately.
- [ ] Implement 24% standard VAT, 40,000-euro threshold tracking and transaction-specific exceptions.
- [ ] Localise invoice numbering, dates, currency, VAT details and mandatory invoice information for Estonian use.
- [ ] Keep local-first data storage and explain clearly what is sent to any external AI service.
- [ ] Add automated tests for each business form, tax year, boundary value, VAT threshold and invalid input.
- [ ] Test Estonian-language mobile and desktop flows, including iPhone Safari/Chrome and Android.
- [ ] Verify official links, legal wording and tax-year values immediately before release.
- [ ] Only after all checks pass: prepare the Minutoo.ee deployment separately from Mansdarbs production.

## Safety rule

If the app cannot confidently determine which Estonian business form or tax treatment applies, it must explain the uncertainty and direct the user to EMTA/e-MTA. It must not display a guessed tax amount as payable.
