# Lumen Dental

A dental clinic website with online booking, plus the dashboard the clinic's front desk would use.

**Live site: https://lumen-dental.bolt.host**
**Dashboard: https://lumen-dental.bolt.host/#/clinic**

![Homepage with the booking form](docs/homepage.webp)

This is a demo project. The clinic, the team, the patients and the prices are all made up.

## What you can try

On the website:

- Book a visit: pick a treatment, a day and a free time
- Preview whitening shades on a smile
- Add up how long a visit will take
- Grab one of the next openings for an emergency

In the dashboard:

- See who is in which chair during the day
- Mark patients as arrived, or add a walk-in
- Filter appointments and look at the next few days

Book something on the website, then open the dashboard: your booking is there.

![Clinic dashboard](docs/dashboard.webp)

## How it's built

React 19, TypeScript and Vite, with plain CSS. There's no backend. Bookings are saved in your browser (`localStorage`), so everyone gets their own copy of the demo and nothing you type is sent to me. The text reminders are only shown, not sent. "Reset demo data" at the bottom of the dashboard starts over.

A real clinic would need a database, staff logins and a text message service behind it.

## Run it

You need Node 20 or newer and pnpm.

```
pnpm install
pnpm run dev
```

`pnpm run check` runs the type check, the tests and a production build.

## Code

- `src/bookings.ts`: free times, bookings, walk-ins, holidays
- `src/content.ts`: treatments, prices and team
- `src/site/`: the website
- `src/clinic/Dashboard.tsx`: the dashboard
- `tests/`: tests for the booking logic

Hosted on Bolt. `.npmrc` and `package-lock.json` are there because Bolt installs with npm; I use pnpm locally.
