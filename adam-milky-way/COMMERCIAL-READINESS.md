# ADAM commercialization readiness

**Current scope:** browser-local workspace. A password unlock for a client-side encrypted bundle is not a user account, private hosted workspace, verified licence, revocable server session, or payment entitlement. Local records aren’t synced; transfer an exported JSON backup consciously, treating it as sensitive. A download request is not confirmation that a file exists or was backed up off-device.

Before selling subscriptions or claiming production account access:

1. **Accounts and authorization:** use real identity, account recovery and server-verified authorization. Ensure one account cannot read another account’s data, including through direct endpoints. Plan recovery, session expiry, revocation, and secret rotation. Do not ask users for broker credentials in this local release.
2. **Licensing and payment:** define the paid feature and verify entitlements server-side. Test cancellations, refunds, expired licences, duplicate payment events and receipts before a launch. Do not present client flags as protection.
3. **Privacy and backup:** document where archives and journals live, backup contents and retention, and how export, restoration and deletion work. Test restore after browser reset, blocked storage and two-device transfer. If adding hosted sync, design account isolation, encrypted transport, quotas, deletion and incident-response procedures before enabling it.
4. **Release and support:** verify mobile and desktop user flows, support and incident escalation, accessibility, and dependencies and data-provider terms. Record production test ownership and acceptance criteria; documentation and local tests alone are not production certification.

No account, authentication service, licence service, payment flow or cloud sync is introduced by this change.
