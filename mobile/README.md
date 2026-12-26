# Shadowboxing Club: mobile app

Expo (React Native) app for iOS and Android. See the [main README](../README.md) for setup.

```bash
sh setup.sh          # install libraries
npx expo start       # run, then scan the QR code with Expo Go
```

- Demo mode: no `.env`, so sample data is stored on the phone.
- Backend mode: put the Supabase keys in `.env` (copy `.env.example`).

Key files: `src/store/AppStore.tsx` (all data and actions), `src/store/remote.ts`
(loading from Supabase), `src/constants/theme.ts` (name and colors), `app/` (screens),
`app/admin/` (owner panel).
