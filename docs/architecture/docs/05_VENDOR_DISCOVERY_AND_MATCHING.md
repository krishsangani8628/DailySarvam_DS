# Vendor Discovery, Source Policy and Matching

## 1. Discovery workflow

1. Convert request to service category, symptoms, constraints and search area.
2. Use coarse geolocation: approximate locality centroid or privacy-blurred coordinates, not home pin.
3. Search within user-selected radius (normally 25–50 km).
4. Query approved sources and merge duplicates.
5. Store source URL/platform, listing ID, capture time and fields used.
6. Filter candidates with valid service category, distance and at least one permitted contact path.
7. If a phone number exists, queue one candidate at a time for calls.
8. If no phone number exists but an official/approved platform supports appointment requests, submit a minimum-data request only after the user has authorised that platform and the form fields; store the submission and response reference. Do not pretend an appointment request is a confirmed booking.
9. If there is no permitted phone or request channel, mark `NO_CONTACT_CHANNEL` and skip/report the candidate.
10. Rank by useful evidence, but keep unknown data unknown.

## 2. Approved source categories

- User-provided phone numbers, contacts or vendor referrals.
- Public business directories with a permitted API or permitted business listing access.
- Map/business APIs such as Google Places or another approved provider, subject to that provider's current terms and attribution rules.
- Official service-company / marketplace APIs or partner integrations where access is available.
- Vendor's own public website or booking channel.
- Public government/association registries where the category is relevant and use is permitted.

Do not assume Urban Company, Justdial, marketplace or social networks provide a public API. Check current developer terms, automation restrictions, geographic coverage, data retention and commercial use before integration.

## 3. Signup and platform-use policy

The user has authorized broad discovery, but the system still applies a safety policy:

- Sign up only on official domain/app and only when a user or workspace policy permits it.
- Read the platform's terms and privacy notice; a privacy notice itself is not a reason to reject a platform.
- Never provide the user's exact home address, personal contact, identity documents, payment details or account credentials to a third party unless the workflow strictly requires it and a user approves.
- OTP, CAPTCHA, identity/KYC, bank/payment credentials, or acceptance of legal agreements must be handed to the user unless a formally approved integration exists.
- Do not bypass CAPTCHA, login restrictions, rate limits or anti-bot controls.
- Do not scrape data where the platform's terms prohibit automated collection.
- Prefer API/official form/request flows. If a booking request form is submitted, store the exact content and provider confirmation.

## 4. Location privacy model

### Data separation

- `search_lat/search_lng`: intentionally blurred/approximate search centre.
- `search_area_label`: city/area; may be shared with permitted search APIs.
- `society_name_ciphertext`: optional, encrypted and withheld from initial discovery by default; decrypt only for an approved scoped disclosure.
- `exact_address_ciphertext`: encrypted; never sent to search provider.
- `society_name_ciphertext`: encrypted until the user explicitly allows its disclosure.
- `address_release_approval`: request-scoped consent record, who approved, when and which vendor received it.

### Vendor call disclosure

Before match: give only a broad area or society name if allowed. Do not reveal house number, flat number, floor, exact coordinates or personal mobile number.

After match: request approval to share the exact visit address. If the user has enabled a clearly scoped one-time auto-release policy for this request, release only after all hard conditions and final terms pass. Otherwise prompt user. Record the approval and exact recipient.

## 5. Experience and reputation evidence

Record experience as:
- `years_claimed` — what vendor says on the call;
- `years_public_profile` — what a public profile says;
- `years_documented` — supported by a relevant certificate/association/profile if available;
- `verification_status` — `UNVERIFIED`, `PUBLIC_PROFILE_MATCH`, `DOCUMENT_CHECKED`, `USER_REFERENCE_CHECKED`.

Do not describe vendor as “verified 5-year expert” unless a defined evidence check was actually completed. Reviews and ratings must include source and date; they are not proof of technical competence.

## 6. Candidate normalization

Normalize the following:
- Indian phone numbers to E.164 format; encrypt at rest and store keyed HMAC for matching/deduplication.
- Vendor names using case/whitespace normalization, but keep original form.
- Service categories to controlled enum/taxonomy.
- Coordinates to decimal values with source and precision metadata.
- Reviews to numeric rating + count + source timestamp; never merge incomparable rating systems without label.

## 7. Discovery no-results behaviour

If no suitable candidates are found:
- Show which sources were checked and their limitations.
- Ask whether to expand radius from 25 to 50 km, or allow a different category/experience rule.
- Never silently change radius or budget.
- Offer a manual number entry option.

## 8. Provider integrations

Build a common interface:

```js
export interface VendorSourceAdapter {
  name: string;
  search(input: {
    serviceCategory: string;
    coarseLatitude: number;
    coarseLongitude: number;
    radiusKm: number;
    language?: string;
  }): Promise<VendorCandidate[]>;
}
```

Implement adapters independently. Each adapter must expose its source terms/configuration, field provenance and rate-limit policy. Do not let an LLM fabricate a vendor, location, phone number or appointment link.
