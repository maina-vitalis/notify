# Notify

Notify is a multi-tenant institutional communication platform. Members use the mobile app to read memos and receive push notifications, institution administrators manage members, and platform administrators provision and oversee institutions.

The repository is a [pnpm workspace](https://pnpm.io/workspaces) managed with [Turborepo](https://turborepo.dev/).

## Workspace

| Path               | Application                                | Responsibility                                                                                               |
| ------------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `apps/api`         | NestJS 12, Drizzle ORM, PostgreSQL, BullMQ | Authentication, RBAC, institutions, departments, members, memos, read receipts, email, and notification jobs |
| `apps/mobile`      | Expo 58, React Native, Expo Router         | Sign-up and sign-in, memo inbox, sent memos, memo creation and editing, history, and push notifications      |
| `apps/admin`       | Next.js 16, React 19                       | Institution dashboard: members, role promotion, and departments                                              |
| `apps/super-admin` | Next.js 16, React 19                       | Platform administration: institution provisioning and the first institution administrator                    |

Each app is self-contained; there are no shared workspace packages.

## Features

- Institution provisioning, email domains, and first-administrator invitations (super-admin only)
- Member self-registration on mobile with an institutional email, institution lookup, and department selection
- Role-based access control; administrators promote members (e.g. to HOD or Dean) from the dashboard
- Departments, with HODs required to belong to at least one department
- Memos targeted by role and optionally by department, with downward-only targeting rules
- Server-side read receipts, an inbox with read state, and a sent view with read counts
- Editing of published memos (title, content, priority only; the audience is locked)
- Email OTP and password-based authentication with sessions and refresh tokens in PostgreSQL
- Push-token registration, BullMQ jobs for memo dispatch, and Expo receipt checks
- Resend-backed email delivery

## Requirements

- [Node.js](https://nodejs.org/) 24 or newer
- [pnpm](https://pnpm.io/installation) 12.23.0 through Corepack
- [Docker](https://docs.docker.com/get-docker/) with Docker Compose
- [Bun](https://bun.sh/) for the super-administrator seed script
- Expo development tooling for iOS/Android native development

Enable Corepack and install dependencies:

```bash
corepack enable
pnpm install
```

## Quick start

### 1. Configure environment variables

Create the root environment file used by Docker Compose:

```bash
cp .env.example .env
```

Create the environment file for each app:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/admin/.env.example apps/admin/.env
cp apps/super-admin/.env.example apps/super-admin/.env
cp apps/mobile/.env.example apps/mobile/.env
```

Then fill in `apps/api/.env`:

- `DATABASE_URL` must match `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `POSTGRES_DB` from the root `.env`.
- `JWT_SECRET` must be at least 32 characters (`openssl rand -base64 48`).
- `RESEND_API_KEY` is required at startup.

The API validates `DATABASE_URL`, `REDIS_URL`, `RESEND_API_KEY`, and `JWT_SECRET` when it boots and refuses to start if any are missing.

### 2. Start local infrastructure

The Compose file provides PostgreSQL and Redis:

```bash
docker compose up -d postgres redis
```

Inspect or stop the services with:

```bash
docker compose ps
docker compose down
```

### 3. Apply database migrations

```bash
pnpm --filter api db:migrate
```

To create or update a super-administrator account:

```bash
pnpm --filter api db:seed:super-admin
```

The seed command creates the account or updates the existing account with the same email.

### 4. Start the applications

Run every workspace development server:

```bash
pnpm dev
```

Or run an application independently:

| Application           | Command                                   | URL                            |
| --------------------- | ----------------------------------------- | ------------------------------ |
| API                   | `pnpm --filter api dev`                   | `http://localhost:5000/api/v1` |
| Admin dashboard       | `PORT=3001 pnpm --filter admin dev`       | `http://localhost:3001`        |
| Super-admin dashboard | `PORT=3002 pnpm --filter super-admin dev` | `http://localhost:3002`        |
| Mobile app            | `pnpm --filter mobile dev`                | Expo prints the Metro URL      |

Both Next.js applications default to port `3000`, so give each its own port as shown. The example env files assume `3001` for admin (matching `ADMIN_APP_URL`, used in invitation emails) and `3002` for super-admin (both listed in `CORS_ORIGINS`).

## Environment variables

### API

| Variable               | Required               | Description                                                            |
| ---------------------- | ---------------------- | ---------------------------------------------------------------------- |
| `DATABASE_URL`         | Yes                    | PostgreSQL connection string used by Drizzle ORM                       |
| `REDIS_URL`            | Yes                    | Redis connection URL used by the BullMQ queue                          |
| `JWT_SECRET`           | Yes                    | Access-token signing key; at least 32 characters                       |
| `RESEND_API_KEY`       | Yes                    | Resend API key used for email delivery                                 |
| `EMAIL_FROM`           | Yes                    | Sender address used by the mail service                                |
| `PORT`                 | No                     | API port; defaults to `5000`                                           |
| `CORS_ORIGINS`         | Yes in browser clients | Comma-separated allowed browser origins (`ALLOWED_ORIGINS` also works) |
| `ADMIN_APP_URL`        | No                     | Admin URL in invitation emails; defaults to `http://localhost:3001`    |
| `NODE_ENV`             | No                     | Set to `production` for secure production cookies                      |
| `SUPER_ADMIN_NAME`     | For seeding            | Display name for the seeded super administrator                        |
| `SUPER_ADMIN_EMAIL`    | For seeding            | Email for the seeded super administrator                               |
| `SUPER_ADMIN_PASSWORD` | For seeding            | Password for the seeded super administrator (at least 12 characters)   |

### Docker Compose (root `.env`)

| Variable            | Description                      |
| ------------------- | -------------------------------- |
| `POSTGRES_USER`     | Database user created by Compose |
| `POSTGRES_PASSWORD` | Password for that user           |
| `POSTGRES_DB`       | Database created on first start  |

### Web applications

Both dashboards read `NEXT_PUBLIC_API_URL` (the API origin, without `/api/v1`) and fall back to `http://localhost:5000`:

```env
NEXT_PUBLIC_API_URL="http://localhost:5000"
```

### Mobile application

The mobile app reads `EXPO_PUBLIC_API_URL` (the API origin, without `/api/v1`) and falls back to `http://localhost:5000`:

```env
EXPO_PUBLIC_API_URL="http://localhost:5000"
```

When running on a physical device, `localhost` refers to the device. Set this variable to the API's LAN address or public HTTPS URL instead.

## Redis and notifications

Redis backs the BullMQ `notifications` queue. The API reads `REDIS_URL`, configures BullMQ globally, and registers the queue in `apps/api/src/modules/notifications/notifications.module.ts`; the processor handles memo dispatch and Expo receipt checks.

Both unencrypted and TLS-enabled Redis URLs are supported:

```env
REDIS_URL="redis://localhost:6379"
REDIS_URL="rediss://username:password@redis.example.com:6379"
```

BullMQ keys use the `notify:bull` prefix. The notification queue requires Redis to be available. Local Redis data is persisted in the `redis_data` Compose volume.

## Database workflow

Drizzle schema definitions live in `apps/api/src/database/schema`, and migrations live in `apps/api/src/database/migrations`.

| Command                                 | Purpose                                                      |
| --------------------------------------- | ------------------------------------------------------------ |
| `pnpm --filter api db:generate`         | Generate migration files after schema changes                |
| `pnpm --filter api db:migrate`          | Apply committed migrations                                   |
| `pnpm --filter api db:push`             | Push schema changes directly; intended for local prototyping |
| `pnpm --filter api db:seed:super-admin` | Create or update the super-administrator account             |

Use generated migrations for shared development and production environments. Avoid using `db:push` against a shared database.

## Common commands

### Repository-wide

| Command             | Description                                               |
| ------------------- | --------------------------------------------------------- |
| `pnpm dev`          | Start all available development servers through Turborepo |
| `pnpm build`        | Build the API                                             |
| `pnpm build:mobile` | Export the mobile application bundle for Android          |
| `pnpm lint`         | Run workspace lint tasks                                  |
| `pnpm format`       | Format files with Prettier                                |

### API

| Command                        | Description                |
| ------------------------------ | -------------------------- |
| `pnpm --filter api dev`        | Start NestJS in watch mode |
| `pnpm --filter api build`      | Build the API              |
| `pnpm --filter api start:prod` | Run the compiled API       |
| `pnpm --filter api lint`       | Lint the API               |
| `pnpm --filter api test`       | Run unit tests             |
| `pnpm --filter api test:cov`   | Run tests with coverage    |

### Web applications

```bash
pnpm --filter admin dev
pnpm --filter admin build
pnpm --filter super-admin dev
pnpm --filter super-admin build
```

### Mobile application

```bash
pnpm --filter mobile dev
pnpm --filter mobile lint
pnpm --filter mobile build
pnpm --filter mobile android
pnpm --filter mobile ios
```

## API overview

Every route is served under the versioned prefix `/api/v1` (for example `http://localhost:5000/api/v1/memos`). Main route groups are:

| Route group     | Purpose                                                                             |
| --------------- | ----------------------------------------------------------------------------------- |
| `/auth`         | Sign-up, sign-in, OTP, tokens, sessions, sign-out                                   |
| `/institutions` | Provisioning, institution lookup, invitations, email domains                        |
| `/members`      | Member list, role changes, department assignment, registration completion           |
| `/departments`  | Department CRUD for an institution                                                  |
| `/memos`        | Create, inbox (`GET /memos`), sent (`GET /memos/sent`), detail, edit, read receipts |
| `/notification` | Push-token registration and deactivation                                            |
| `/admin`        | Super-admin endpoints                                                               |
| `/users`        | Scaffolded CRUD; not used by any client and scheduled for removal                   |

The source for each route group is under `apps/api/src/modules`.

## Production build

Build and run the API:

```bash
pnpm --filter api build
pnpm --filter api start:prod
```

For deployment:

- Use managed PostgreSQL and Redis, or provision equivalent services.
- Set all required API environment variables in the deployment environment.
- Configure the public API URL for the web and mobile applications.
- Update `CORS_ORIGINS` with the deployed web origins.
- Set `REDIS_URL` to the deployed Redis endpoint. Use `rediss://` when the provider requires TLS.
- Use committed database migrations before starting the new API release.

## Troubleshooting

### Database connection fails

Confirm that PostgreSQL is running and that the root `.env` credentials match the `DATABASE_URL` in `apps/api/.env`:

```bash
docker compose ps postgres
docker compose logs postgres
```

### Redis connection fails

Confirm that Redis is running on the endpoint expected by BullMQ:

```bash
docker compose ps redis
docker compose logs redis
```

The local example expects Redis at `redis://localhost:6379`. Check that `REDIS_URL` in `apps/api/.env` matches the running service.

### The browser reports a CORS error

Add the exact web application origin to `CORS_ORIGINS` in `apps/api/.env`, including the scheme and port.

### The mobile app cannot reach the API

A physical device cannot use the development machine's `localhost`. Set `EXPO_PUBLIC_API_URL` to the API's LAN address or public HTTPS URL and restart Expo.

## Contributing

- Keep app-specific scripts in the relevant `package.json`.
- Keep shared Turborepo tasks in the root `turbo.json`.
- Use `pnpm --filter <workspace> <command>` for focused workspace commands.
- Run the relevant lint and build tasks before submitting changes.
- Never commit `.env` files or credentials.
