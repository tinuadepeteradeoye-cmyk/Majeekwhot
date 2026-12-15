# MajeekWhot

MajeekWhot is a free-to-play gaming platform foundation built with TanStack
Start, React, TypeScript, TanStack Router, TanStack Query, and Tailwind CSS.
Cash deposits, stakes, payouts, and cash prizes are not enabled.

## Run locally

```bash
npm install
npm run dev
```

The app is served at `http://localhost:3000`.

## Current status

The initial UI foundation includes the responsive brand system, public
navigation, homepage, game catalog and status pages, login and registration
availability notices, a non-demo player hub status page, tournament status,
responsible-play information, and a wallet page that explicitly rejects
transfers. Authentication, gameplay, live matches, tournaments, and admin
services are not implemented. No live player counts, matches, balances, or
tournament data are fabricated.

A dormant schema foundation exists for NGN manual bank-transfer requests,
append-only ledger entries, and payment audit events. RLS is enabled with no
client policies, and ledger/audit rows cannot be updated or deleted. there is
no payment endpoint, bank details, deposit form, or credit operation. Do not
send funds to any account claiming to represent MajeekWhot.

Terms and privacy pages are clearly marked as pending legal review and should
not be treated as published policies.

## Architecture

- `src/routes/` uses TanStack Router file-based routing.
- `src/components/` contains shared responsive UI.
- `src/features/` contains domain-specific presentation data.
- `src/router.tsx` creates a request-scoped TanStack Query client.
- `supabase/migrations/` contains the initial dormant manual-deposit schema.
- Authoritative multiplayer services, Supabase, and Redis are future phases.

## Checks

```bash
npm run lint
npm run check
npm run build
```
