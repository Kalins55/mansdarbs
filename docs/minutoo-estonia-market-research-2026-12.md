# Minutoo Estonia — market and product research notes

Research date: 11 December 2026  
Scope: early product direction for the Estonia preview. This is desk research, not user research or legal advice.

## 1. Market context (official Statistics Estonia)

Statistics Estonia reports for 2025:
- 159,827 economically active enterprises.
- 139,774 private limited companies (OÜ).
- 17,133 sole proprietors (FIE).
- 207,008 economically active enterprises and non-profit institutions combined.

The combined 207,008 figure must not be presented as the number of potential Minutoo customers: it includes non-profit institutions and other legal forms. Likewise, the 139,774 OÜs are not all microbusinesses or prospective users.

Among enterprises with fewer than 10 employees in 2025, larger activity groups include:
- Professional, scientific and technical activities: 23,994.
- Wholesale/retail and motor vehicle repair: 22,428.
- Construction: 16,446.
- Information and communication: 14,426.
- Agriculture, forestry and fishing: 10,013.
- Other service activities: 8,783.
- Transport and storage: 8,646.

Product implication: examples and onboarding should reflect practical solo/small-service work (repair, construction, transport, digital/professional services, agriculture and other services), not only office-based companies. These figures describe enterprises by employee size and activity, not the number of self-employed individuals.

Source: Statistics Estonia, Economic units, tables ER007 and ER025:
https://stat.ee/en/economic-units

## 2. Important terminology correction

The current preview presents ettevõtluskonto, FIE and OÜ as three “business forms”. This is convenient shorthand but technically imprecise:
- FIE and OÜ are registered legal/business forms.
- Ettevõtluskonto is a simplified business-income tax arrangement linked to a bank account, not a separate company legal form. EMTA currently says it can be opened only at LHV.
- EMTA says expenses cannot be deducted from income received through an entrepreneur account.
- EMTA lists examples where it may fit: services to private individuals (e.g. babysitting, home help, tutoring, gardening), platform work, handmade products with low costs, and certain rental income.
- The arrangement is not universally suitable. For example, the customer's type and the person's expenses matter.

Recommended copy direction (Estonian):
“Milline võimalus sobib sinu tööga?” (“Which option fits your work?”)
Then explain separately:
1. Ettevõtluskonto — simplest for eligible low-expense work; costs are not deductible.
2. FIE — individual entrepreneur; business-related costs and reporting obligations apply.
3. OÜ — separate limited company; company accounting and annual-report duties apply.

Avoid suggesting that the user should choose one solely from a short quiz. Explain the trade-offs and link to EMTA.

Source: Estonian Tax and Customs Board, Entrepreneur account:
https://www.emta.ee/en/private-client/taxes-and-payment/taxable-income/entrepreneur-account

## 3. Competitive landscape and positioning

The Estonian market already has established accounting products. A recent market guide compares Merit Aktiva, SimplBooks, SmartAccounts and the state e-Financials, with features such as accounting entries, tax-return preparation, bank connections, e-invoices and annual reports:
https://eestifirma.ee/en/accounting-software-estonia/

This means Minutoo should not claim to replace accounting software or compete on a feature checklist. The stronger initial position is a very simple, no-account starting point for people who are not ready for full accounting software:
- understand the basic options before registering;
- keep a small, understandable record of money in and out;
- keep control of and export their own data;
- know which official source to check next;
- graduate to a full accounting product or accountant when their needs grow.

Price listings from directories are indicative only and should not be used in public comparisons without checking each provider's current official price list. Minutoo's differentiator should be simplicity and user control, not an unsupported “cheapest” claim.

## 4. What the current prototype already supports

- Estonian-first interface with English toggle.
- No account required.
- Local browser storage for ledger entries.
- Income/expense entry, editing, totals and CSV export.
- JSON backup and restore.
- Offline app-shell caching after first successful visit.
- Basic FIE reminders and links to official sources.

## 5. Recommended next steps (in order)

1. Correct the heading “business forms” to a neutral phrase such as “options for working independently”; clarify that ettevõtluskonto is not a legal entity.
2. Make the first screen answer three questions in plain language: what Minutoo does, what it does not do, and where the user's data is stored.
3. Add a short “when this may fit / when it may not fit” explanation to each of the three options, always linking to EMTA.
4. Keep the ledger deliberately small and reliable. Test backup/restore, CSV safety, decimal input, mobile keyboard behaviour and offline opening before adding new features.
5. Recruit a small usability pilot (5–10 people) across FIE, OÜ, entrepreneur-account users and people considering self-employment. Ask them to use sample data only. This is the only way to validate whether the product actually reduces confusion; desk research cannot substitute for it.
6. Do not add tax calculators or automated personal recommendations until the official rules, edge cases and test cases are independently verified.

## 6. Research limitations

- No interviews or real user testing were conducted for these notes.
- Statistics Estonia's enterprise counts are not a direct measure of Minutoo's addressable market.
- Competitor information is a high-level orientation, not a complete feature/price audit.
- Tax and legal information can change. Recheck EMTA immediately before publishing any tax-related changes.
