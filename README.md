# Steady Habits

A calm, minimal daily habit tracker built while learning the local project → Git → GitHub → Vercel workflow.

## Features

- Add small daily habits.
- Check habits off for the current local date.
- Keep habits and completion history in browser `localStorage`.
- Use the tracker comfortably on mobile or desktop.

No account, database, API key, or environment variable is required.

## Run locally

Install Node.js 20.9 or newer and pnpm 11.9, then run:

```bash
pnpm install
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Verify before publishing

```bash
pnpm lint
pnpm build
```

## How the data works

Each habit has a stable ID, name, creation timestamp, and a list of completed local calendar dates. The complete list is stored under the versioned browser key `steady-habits:v1`.

Because the data lives only in the current browser, clearing browser storage or opening the site in another browser starts with an empty list.
