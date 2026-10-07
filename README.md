# DeshiMock

Paste SQL or Prisma and download Bangladesh relational mock data. Pasted SQL is stored for a signed-in user and is never executed.

**Live:** [deshimock.drawtheme.com](https://deshimock.drawtheme.com/)

## Setup

Requires Node.js 20.9 or newer and pnpm 11.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Script              | What it does                  |
| ------------------- | ----------------------------- |
| `pnpm dev`          | Start the Next.js app         |
| `pnpm typecheck`    | Run `tsc --noEmit`            |
| `pnpm lint`         | ESLint. Warnings fail the run |
| `pnpm lint:fix`     | ESLint with fixes             |
| `pnpm format`       | Write Prettier formatting     |
| `pnpm format:check` | Check Prettier formatting     |
| `pnpm test`         | Run Vitest                    |
| `pnpm build`        | Production build              |

## Checks

`pnpm install` installs Lefthook.

- **pre-commit:** Prettier, then ESLint, on staged files
- **commit-msg:** Commitlint. Conventional Commits, lowercase subject, 50 characters max
- **pre-push:** typecheck, lint, format check, and tests

GitHub Actions runs those checks and `pnpm build` on pushes to `main` and on pull requests. Pull requests also run Commitlint on the commit range.

`console` is an ESLint error in every file.
