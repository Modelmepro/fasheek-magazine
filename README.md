# Veri Clearance

Veri Clearance is a multi-entity bill-pay, payroll treasury, AI contract ledger, tax, and AI CFO application.

## Local setup

1. Copy `.env.example` to `.env.local`.
2. For UI review without provider keys, set `DEMO_MODE=true`. Demo mode never moves money, decrypts vault secrets, or writes live contract files to Supabase Storage.
3. For live operation, fill every required secret. Missing keys fail closed.
4. `npm install`
5. `npx prisma db push` after `DATABASE_URL` and `DIRECT_URL` are set.
6. `npm run dev`

## Schema notes

Models requested without a prior field list are defined as follows:

- `Biller`: category, login URL, payment mode, encrypted vault ref, last statement and minimum amounts.
- `Passkey`: WebAuthn credential id, public key, counter, transports.
- `AuthorityMandate`: scope type, biometric signature, expiry, revoke timestamp.
- `PaydayRule`: reserve buffer and default payment mode.
- `PaydayRun`: status, reserve applied, summary JSON.
- `BusinessEntity`: optional Plaid item/account IDs, encrypted Plaid access token, transactions cursor, and Mercury account ID so bank webhooks can map a provider event to the owning entity.
- `RevenueInflow`: amount, source, pending flag, settlement time, unique provider `externalId`.
- `PaymentLog`: amount, mode, status, confirmation.
- `AuditLog`: SHA-256 hash chain (`prevHash`, `entryHash`).
- `CpaAccessGrant`: hashed token, expiry, revoke timestamp.

Next.js 16 uses `proxy.ts` for the API perimeter that earlier Next.js versions placed in `middleware.ts`.
