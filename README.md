# Notify

Notify is a multi-tenant institutional communication platform. Members use the mobile app to read memos and receive push notifications, institution administrators manage members, and platform administrators provision and oversee institutions.

The repository is a [pnpm workspace](https://pnpm.io/workspaces) managed with [Turborepo](https://turborepo.dev/).

## Workspace

| Path                         | Application                                | Responsibility                                                                                  |
| ---------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `apps/api`                   | NestJS 12, Drizzle ORM, PostgreSQL, BullMQ | Authentication, RBAC, institutions, members, memos, email, device tokens, and notification jobs |
| `apps/mobile`                | Expo 58, React Native, Expo Router         | Cross-platform mobile experience for authentication, memos, history, and notifications          |
| `apps/admin`                 | Next.js 16, React 19                       | Institution administration dashboard                                                            |
| `apps/super-admin`           | Next.js 16, React 19                       | Platform administration for users and institutions                                              |
| `packages/ui`                | React                                      | Shared UI components                                                                            |
| `packages/typescript-config` | TypeScript                                 | Shared TypeScript configuration                                                                 |
| `packages/eslint-config`     | ESLint                                     | Shared linting configuration                                                                    |

## Features

- Institution provisioning, domains, invitations, and member registration
- Role-based access control for institution members
- Memo publishing and inbox retrieval
- Email OTP and password-based authentication
- Session, refresh-token, and email-token persistence in PostgreSQL
- Push-token registration and deactivation
- BullMQ jobs for memo dispatch and Expo receipt checks
- Resend-backed email delivery
- Separate administrator and platform-super-administrator dashboards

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

Create the API environment file:

```bash
cp apps/api/.env.example apps/api/.env
```

Update `apps/api/.env` with working values. A typical local configuration is:

```env
DATABASE_URL="postgresql://notify_user:change_me@localhost:5432/notify_db"
REDIS_URL="redis://localhost:6379"
PORT="5000"

CORS_ORIGINS="http://localhost:3000"

RESEND_API_KEY=""
EMAIL_FROM="Notify <no-reply@example.com>"
ADMIN_APP_URL="http://localhost:3001"

SUPER_ADMIN_NAME="Super Administrator"
SUPER_ADMIN_EMAIL="superadmin@example.com"
SUPER_ADMIN_PASSWORD="replace-with-a-strong-password"
```

The database URL must match `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `POSTGRES_DB` from the root `.env` file. Make sure `REDIS_URL` is present in `apps/api/.env`; the API validates it during startup.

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

| Application           | Command                         | Default URL               |
| --------------------- | ------------------------------- | ------------------------- |
| API                   | `pnpm --filter api dev`         | `http://localhost:5000`   |
| Admin dashboard       | `pnpm --filter admin dev`       | `http://localhost:3000`   |
| Super-admin dashboard | `pnpm --filter super-admin dev` | `http://localhost:3000`   |
| Mobile app            | `pnpm --filter mobile dev`      | Expo prints the Metro URL |

Both Next.js applications use port `3000` by default. API invitation links default to `http://localhost:3001`, so assign distinct ports when running both dashboards:

```bash
PORT=3001 pnpm --filter admin dev
PORT=3002 pnpm --filter super-admin dev
```

Set `ADMIN_APP_URL` to the URL used by the admin dashboard so invitation links open the correct application.

## Environment variables

### API

| Variable               | Required               | Description                                             |
| ---------------------- | ---------------------- | ------------------------------------------------------- |
| `DATABASE_URL`         | Yes                    | PostgreSQL connection string used by Drizzle ORM        |
| `REDIS_URL`            | Yes                    | Redis connection URL used by the BullMQ queue           |
| `PORT`                 | No                     | API port; defaults to `5000`                            |
| `RESEND_API_KEY`       | Yes                    | Resend API key used for email delivery                  |
| `EMAIL_FROM`           | Yes                    | Sender address used by the mail service                 |
| `ADMIN_APP_URL`        | No                     | Admin URL in invitation links; defaults to port `3001`  |
| `CORS_ORIGINS`         | Yes in browser clients | Comma-separated list of allowed browser origins         |
| `JWT_SECRET`           | No                     | Access-token signing key; a development fallback exists |
| `NODE_ENV`             | No                     | Set to `production` for secure production cookies       |
| `SUPER_ADMIN_NAME`     | For seeding            | Display name for the seeded super administrator         |
| `SUPER_ADMIN_EMAIL`    | For seeding            | Email for the seeded super administrator                |
| `SUPER_ADMIN_PASSWORD` | For seeding            | Password for the seeded super administrator             |

### Web applications

Both web applications use `NEXT_PUBLIC_API_URL` and fall back to `http://localhost:5000`:

```env
NEXT_PUBLIC_API_URL="http://localhost:5000"
```

### Mobile application

The mobile app uses `EXPO_PUBLIC_API_URL` and falls back to `http://localhost:5000`:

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
| `pnpm build:mobile` | Export the mobile application for web                     |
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
| `pnpm --filter api test:e2e`   | Run end-to-end tests       |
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

The API is served without a global route prefix. Main route groups are:

- `/auth` and `/api/auth`
- `/users`
- `/admin`
- `/institutions`
- `/members`
- `/memos`
- `/notification`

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
