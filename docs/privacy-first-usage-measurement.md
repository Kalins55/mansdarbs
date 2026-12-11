# Minutoo — privacy-first usage measurement

## Status

No analytics or click tracking is currently enabled in this preview. The income and expense register remains local to the user's browser. This document defines a future measurement boundary; it does not activate data collection.

## Why measure anything?

The purpose is to learn which parts of Minutoo are useful and where the interface is confusing. Measurement must improve the product without identifying or following people.

## Allowed aggregate counters

If a privacy-reviewed counter service is added later, it may accept only a fixed event name from an allowlist, for example:

- `open_home`
- `open_business_form`
- `open_fie_checklist`
- `add_record`
- `edit_record`
- `export_csv`
- `create_backup`
- `switch_language`

The service may retain only totals grouped by event name and calendar day. These totals answer questions such as “How often was CSV export used this week?” They must not be joined into a per-person journey.

## Never collect

- Names, email addresses, phone numbers or account identifiers.
- IP addresses, precise location, device fingerprints, persistent IDs or session IDs in Minutoo's own analytics records.
- Individual click histories or a replay of a person's actions.
- Income, expense amounts, dates, descriptions, customer details, backup contents or any other ledger data.
- Free-text form contents, query strings or full page URLs containing user-provided values.

Do not attach event counters to ledger operations in a way that transmits the record, amount, date or description.

## Technical requirements before activation

1. Keep analytics disabled until an aggregate-only endpoint and its storage are implemented and tested.
2. Accept only the fixed event allowlist; reject arbitrary payload fields.
3. Store only a daily integer counter per event. Do not store raw event logs.
4. Do not read or persist IP, user-agent, referrer, cookies, local-storage identifiers or request headers for analytics.
5. Apply retention limits to daily aggregates and document them publicly.
6. Review the hosting provider's transient network metadata handling. Do not promise that network infrastructure never processes an IP address; distinguish transient delivery/security processing from Minutoo's own stored analytics.
7. Make the privacy explanation visible before enabling measurement, and provide a clear way to keep using Minutoo without optional analytics if the final implementation requires user choice.
8. Test the production network requests to confirm that no ledger content or identifiers leave the device.

## Current user-facing promise

The register stays on the user's device. No account is required. No usage analytics are currently active. Do not change this wording until any future measurement has been implemented, tested and accurately disclosed.

## Decision rule

If a proposed metric requires identifying a person, storing a click trail, or transmitting financial-record content, do not implement it. Prefer a smaller aggregate count or no measurement at all.
