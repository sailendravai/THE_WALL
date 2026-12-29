# THE_WALL

**Live site:** [www.sailendravai.com.np](https://www.sailendravai.com.np/)

The Wall is a public sticky-note message board. Visitors can leave and arrange notes on the wall; the owner has controls for managing notes.

## Stack

- Next.js 16 with React 19 and TypeScript
- PostgreSQL accessed through Drizzle ORM
- Vercel Web Analytics in production

## Run locally

Requires Node.js and pnpm, plus a PostgreSQL database. Set `DATABASE_URL` to the database connection string, then run:

```sh
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Use `pnpm build` to create a production build and `pnpm start` to serve it.