# The Wall — Floating Message Wall

A small interactive message wall where visitors can leave colourful sticky notes that gently float around the screen. Visitors can manage the notes they created, while the site owner has additional moderation controls.

## Features

- **Public message wall:** View up to 200 recent notes.
- **Post a note:** Add your name, a message (up to 280 characters), and choose from five note colours.
- **Floating notes:** Notes drift around the wall and bounce within its boundaries.
- **Personal note controls:** Visitors can move or delete notes created in their browser.
- **Owner dashboard:** The owner can move, resize, hide/show, and delete any note.
- **Live refresh:** The wall refreshes periodically and when the page regains focus.
- **Responsive interface:** Designed for desktop and mobile screens.
- **Reduced-motion support:** Floating animation is disabled when the visitor prefers reduced motion.

## Tech Stack

- [Next.js 16](https://nextjs.org/) — App Router and server actions
- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [PostgreSQL](https://www.postgresql.org/) — persistent message storage
- [Drizzle ORM](https://orm.drizzle.team/)
- [SWR](https://swr.vercel.app/) — periodic data refresh and optimistic updates
- [Lucide React](https://lucide.dev/) — icons
- [Vercel Analytics](https://vercel.com/docs/analytics) — production analytics

## Getting Started

### 1. Requirements

Install the following before starting:

- Node.js (a version compatible with Next.js 16)
- pnpm
- PostgreSQL database

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure the database

Create a PostgreSQL database, then add a `.env.local` file in the project root:

```env
DATABASE_URL="postgresql://USERNAME:PASSWORD@HOST:5432/DATABASE_NAME"
```

Replace the placeholders with your PostgreSQL connection details.

Create the `messages` table using the following SQL:

```sql
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  author TEXT NOT NULL DEFAULT 'Anonymous',
  content TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT 'yellow',
  x REAL NOT NULL DEFAULT 50,
  y REAL NOT NULL DEFAULT 50,
  rotation REAL NOT NULL DEFAULT 0,
  scale REAL NOT NULL DEFAULT 1,
  hidden BOOLEAN NOT NULL DEFAULT FALSE,
  owner_token TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

The table definition matches `lib/db/schema.ts`. This project currently does not include a database migration script, so create the table before running the app.

### 4. Start the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Create a production build

```bash
pnpm build
pnpm start
```

## Routes

| Route | Description |
| --- | --- |
| `/` | Public floating message wall |
| `/owner` | Owner sign-in page; redirects to the wall if already signed in |

## How Note Ownership Works

Each browser receives a unique token stored in `localStorage`. The token is sent with note creation and management requests, allowing that browser to move or delete its own notes after a reload.

The owner signs in separately using an HTTP-only session cookie. Owner-only server actions verify that session before allowing moderation operations.

**Note:** A browser token is a convenience mechanism, not a full user account. Clearing browser storage or switching browsers can prevent a visitor from managing notes they previously created.

## Project Structure

```text
floating-message-wall/
├── app/
│   ├── actions/
│   │   ├── messages.ts       # Create, fetch, move, resize, hide and delete notes
│   │   └── owner.ts          # Owner authentication and session checks
│   ├── owner/
│   │   └── page.tsx          # Owner sign-in route
│   ├── globals.css           # Global styles and wall design
│   ├── layout.tsx            # Root layout, fonts and analytics
│   └── page.tsx              # Main wall page
├── components/
│   ├── compose-form.tsx      # Form for submitting a note
│   ├── message-wall.tsx      # Wall rendering and data refresh
│   ├── owner-login-form.tsx  # Owner login form
│   ├── owner-panel.tsx       # Owner status and sign-out
│   ├── sticky-note.tsx       # Floating, draggable sticky note
│   └── ui/                   # Shared UI components
├── lib/
│   ├── db/
│   │   ├── index.ts          # PostgreSQL connection and Drizzle instance
│   │   └── schema.ts         # Message table schema
│   ├── use-owner-token.ts    # Per-browser note ownership token
│   └── utils.ts              # Shared utilities
├── public/                   # Logos, icons and image assets
├── package.json
└── README.md
```

## Available Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Run the local development server |
| `pnpm build` | Create an optimized production build |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint |

## Deployment

The app can be deployed to a platform that supports Next.js, such as Vercel.

Before deployment:

1. Provision a PostgreSQL database.
2. Create the `messages` table using the SQL above.
3. Add `DATABASE_URL` to the deployment environment variables.
4. Review and secure the owner authentication implementation.
5. Deploy the application and verify that posting, refreshing, and owner controls work.

## Security Notes

- **Change the owner credentials before deploying.** The current implementation contains hard-coded owner credentials in `app/actions/owner.ts`. Replace this approach with securely managed environment variables or a proper authentication provider, and never commit real secrets to source control.
- The owner cookie is configured with `httpOnly`, `secure`, and `sameSite: 'none'`. Test the authentication flow in the target hosting environment and use an appropriate CSRF protection strategy before exposing the app publicly.
- Add rate limiting, spam protection, and input moderation if the wall will be open to the public.
- Keep your `.env.local` file and database credentials out of Git.

## License

No license file is currently included. All rights reserved unless the project owner specifies otherwise.
