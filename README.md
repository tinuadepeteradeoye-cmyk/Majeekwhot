# MajeekWhot

MajeekWhot is a free-to-play gaming platform foundation built with TanStack
Start, React, TypeScript, TanStack Router, TanStack Query, and Tailwind CSS.
Cash deposits, stakes, payouts, and cash prizes are not enabled.
MajeekWhot is a product of NaijaGamers Limited (RC 8730245).

## Run locally

```bash
npm install
npm run dev
```

The app is served at `http://localhost:3000`.

## Supabase setup (phase 2)

1. Create a Supabase project and copy `.env.example` to `.env`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` using the project's
   public URL and public anon/publishable key. Never put a `service_role` or
   secret key in this app.
3. Apply migrations in timestamp order from `supabase/migrations/` using the
   Supabase SQL editor or the Supabase CLI.
4. In Supabase Auth, require email verification, set the minimum password
   length to at least 12, and allow the local and production `/auth/callback`
   URLs.
5. Set the production site URL and configure email delivery before inviting
   users.

The app remains in an unconfigured state until valid project settings and
migrations are supplied. Signup, login, email verification, password recovery,
and profile access cannot be live-tested without a configured Supabase project.

## Current status

Implemented foundation: the responsive brand system, public navigation,
homepage, game catalog, Supabase email/password auth flows, email verification
callback, password recovery/reset, RLS-protected editable player profiles,
web platform identity, and a playable local WHOT match against an explicitly
identified AI with three difficulty levels.

The local WHOT game uses the documented MajeekWhot house rules on its rules
page and has focused rules/AI tests. Phase 4 adds a local 3D snooker frame with
a billiards collision simulation, cushions, pockets, foul scoring, AI shots,
and player aim/power/spin controls. Neither game is authoritative online play:
matches are neither persisted nor ranked, and no coins or rewards are issued.
Not implemented: human multiplayer, account/device history, account deletion,
identity linking, table tennis, tournaments, virtual wallet services, and
admin services. No live player counts, matches, balances, or tournament data
are fabricated. Private profile data is protected by database RLS. No
privileged Supabase key or real-money payment action exists in the browser.

A dormant schema foundation exists for NGN manual bank-transfer requests,
append-only ledger entries, and payment audit events. RLS is enabled with no
client policies, and ledger/audit rows cannot be updated or deleted. There is
no payment endpoint, bank details, deposit form, or credit operation. Do not
send funds to any account claiming to represent MajeekWhot.

Terms and privacy pages are clearly marked as pending legal review and should
not be treated as published policies.

## Architecture

- `src/routes/` uses TanStack Router file-based routing.
- `src/components/` contains shared responsive UI.
- `src/features/` contains auth and game domain modules.
- `src/features/whot/rules.ts` contains the pure local WHOT rules and AI.
- `src/features/snooker/physics.ts` and `rules.ts` contain the local snooker
  ball simulation and frame rules; `SnookerGame.tsx` renders the 3D practice
  table with React Three Fiber.
- `src/lib/supabase.ts` creates a browser Supabase client from public env vars.
- `src/lib/database.types.ts` defines the typed profile database contract.
- `src/router.tsx` creates a request-scoped TanStack Query client.
- `supabase/migrations/` defines isolated player-profile and dormant payment
  schemas with row-level security.
- Authoritative multiplayer services and Redis remain future phases.

## Checks

```bash
npm test
npm run lint
npm run check
npm run build
```
