# Shadowboxing Club

The gym membership app for **iOS and Android**, plus its backend.

| Folder | What it is |
|---|---|
| [`mobile/`](mobile/) | The app (Expo / React Native, one codebase for iPhone and Android) |
| [`supabase/`](supabase/) | The backend: database, security rules, server functions, starter data, tests |

## Features

**Members:** sign up / sign in, buy a membership, entrance QR pass (signed by the
server, changes every 30 s), class calendar with booking and 1-hour reminders,
boxing equipment shop, community chat (live), legendary fights explained, boxing
playlist, and "The Gym" (the space, floor plan and equipment).

**Owner admin panel:** dashboard (members, revenue, check-ins, stock), door
scanner, members (extend, block, delete), class schedule, shop and orders,
announcements (sent live to members), plan prices, playlist, fights, and chat moderation.

## Quick start (demo mode, no backend)

```bash
cd mobile
sh setup.sh
npx expo start
```

Scan the QR code with **Expo Go** on your phone. Without backend keys the app runs
in demo mode with sample data stored on the phone.

## Go live with the backend (Supabase)

1. Create a free project at <https://supabase.com>.
2. In **SQL Editor**, run `supabase/migrations/20261226000000_init.sql`, then `supabase/seed.sql`.
3. Copy `mobile/.env.example` to `mobile/.env` and fill in the **Project URL** and
   **anon public key** (Project Settings → API).
4. Restart the app (`npx expo start --clear`) and create your account in the app.
5. Make yourself the owner. In SQL Editor run:
   ```sql
   update public.profiles set role = 'owner' where email = 'YOUR-EMAIL';
   ```
6. Sign out and in again: you now land in the admin panel.

Before launch, replace the placeholder plan prices, product prices and
"Coach TBC" names from the admin panel, and fill in the address, opening hours and
phone number in `mobile/app/gym.tsx`.

## Security (what the server enforces)

- Members see only their own profile, payments and check-ins; the owner sees everything.
- Members cannot give themselves a membership, the owner role, or unblock themselves.
- Bookings respect class capacity and require an active membership.
- Entrance QR codes are signed with a secret that never leaves the server; old,
  forged or blocked members' codes are refused.
- Chat messages carry the sender's real name; blocked members cannot read or post.

Run the 38 database tests (no Supabase account needed):

```bash
cd supabase/tests && npm install && npm test
```

## Roadmap

- **Payments (Stripe):** card / Apple Pay / Google Pay for memberships and gear.
  Payments are **simulated** today (`buy_plan` and `checkout` in the migration).
- **Push notifications** when the app is closed (Expo push + a server trigger).
- **App Store / Google Play release** with EAS Build: needs an Apple Developer
  account ($99/yr) and a Google Play developer account ($25 one-time).

## Brand

Raw concrete grey, matte black, yellow as a sparing accent; mascot "Shadow".
The yellow (`#FFD400`) and fonts are proposals until official brand files are supplied.
