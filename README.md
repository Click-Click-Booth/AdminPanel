# AdminPanel

Private dashboard for Click Click Booths: bookings and inquiries, client galleries, media uploads and site settings.

## Run it locally

1. Copy `.env.example` to `.env.local` and fill in the values. Never commit `.env.local`.
2. `npm install`
3. First time only: `npm run db:push`, then `npm run db:seed`
4. `npm run dev`, then open http://localhost:3001

The database tables are defined in `lib/db/schema.ts`. The public website keeps an identical copy, so change both together.
