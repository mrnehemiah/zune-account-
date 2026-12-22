# Smart Chat Central Messaging — Account contract

ZUNE Account owns the primary ZUNE identity, verified contact methods, account lifecycle, security settings and communication preferences. Smart Chat is the central customer messaging surface.

## Identity linking
- A ZUNE Account and Smart Chat account must be explicitly linked using proof of control of both authenticated sessions.
- Never link accounts by matching an unverified email, phone number, display name or username.
- Store only the two account IDs, link state, verification timestamps and audit metadata required for the link.
- Unlinking/revocation must stop future event delivery without deleting either account or its existing messages.

## Preferences
- Offer Smart Chat as a first-class in-app delivery channel.
- Let users control optional categories and delivery channels. Keep mandatory security/legally required notices governed by the approved essential-notice policy.
- Do not silently enable marketing categories or override a user's channel opt-out.

## Event contract
Account security, password/session changes, verification, profile lifecycle and privacy events may be sent to Smart Chat only when the recipient is the linked account owner. Never send OTPs, reset tokens, passwords, recovery codes or sensitive verification material.

## Acceptance
Linking requires both authenticated sessions; revocation is immediate; notification preferences remain user-controlled; no cross-account identity is inferred.
