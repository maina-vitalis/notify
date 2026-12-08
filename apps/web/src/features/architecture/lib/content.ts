import type { AppCard, Decision, FlowStep, StackGroup } from "../types/architecture.types";

export const apps: AppCard[] = [
  {
    name: "Mobile app",
    path: "apps/mobile",
    role: "Where staff publish memos and everyone reads them. Handles sign-up, email verification and push notifications.",
    stack: ["Expo", "React Native", "Expo Router", "NativeWind", "TanStack Query", "Zustand", "MMKV"],
  },
  {
    name: "API",
    path: "apps/api",
    role: "The single backend for every client: auth, institutions, departments, members, memos and notification delivery.",
    stack: ["NestJS", "Drizzle ORM", "PostgreSQL", "BullMQ", "Redis", "Zod"],
  },
  {
    name: "Admin portal",
    path: "apps/admin",
    role: "For an institution's admin: departments, members, roles, invites and a read-only view of every memo.",
    stack: ["Next.js", "shadcn/ui", "TanStack Query", "TanStack Table", "React Hook Form"],
  },
  {
    name: "Super-admin portal",
    path: "apps/super-admin",
    role: "For the platform owner: onboarding institutions and managing their status and plans.",
    stack: ["Next.js", "shadcn/ui", "TanStack Query"],
  },
  {
    name: "Website",
    path: "apps/web",
    role: "This site. A static landing page that introduces the product and links to the app.",
    stack: ["Next.js", "shadcn/ui", "Tailwind CSS"],
  },
];

export const stack: StackGroup[] = [
  {
    area: "Backend",
    items: [
      { name: "NestJS", why: "Modules per domain keep auth, memos and notifications separate and testable." },
      { name: "Drizzle ORM + PostgreSQL", why: "Typed SQL with schema-first migrations; every table is scoped to an institution." },
      { name: "BullMQ + Redis", why: "Push delivery runs in the background so publishing a memo returns instantly." },
      { name: "Zod (nestjs-zod)", why: "One schema validates each request and generates its DTO type." },
      { name: "Resend", why: "Sends verification and password-reset codes by email." },
    ],
  },
  {
    area: "Mobile",
    items: [
      { name: "Expo + Expo Router", why: "File-based routing and a development build for native modules." },
      { name: "expo-notifications + Expo Push", why: "One push pipeline for both platforms." },
      { name: "TanStack Query", why: "Server cache with optimistic updates, for example when saving a memo." },
      { name: "NativeWind", why: "Tailwind classes in React Native, sharing a theme with the web apps." },
      { name: "MMKV + Secure Store", why: "Fast local preferences, and tokens kept in the device keychain." },
    ],
  },
  {
    area: "Web and tooling",
    items: [
      { name: "Next.js", why: "App Router for the two portals and this site." },
      { name: "shadcn/ui on Base UI", why: "Accessible components owned in the repo, not hidden in a package." },
      { name: "Turborepo + pnpm workspaces", why: "One repo, one install, cached builds per app." },
      { name: "TypeScript everywhere", why: "Shared shapes between API responses and client types." },
    ],
  },
];

export const memoFlow: FlowStep[] = [
  {
    title: "A memo is published",
    body: "A staff member writes a memo in the mobile app, picks a priority and who it is for: everyone, roles, departments, or where they overlap.",
  },
  {
    title: "The API validates and saves it",
    body: "A Zod schema checks the request, then Drizzle writes the memo with its target roles and departments to PostgreSQL.",
  },
  {
    title: "Delivery is queued, not awaited",
    body: "The API adds a dispatch job to a BullMQ queue in Redis and responds straight away, so the author never waits on delivery.",
  },
  {
    title: "A worker fans it out",
    body: "The worker resolves the recipients, drops invalid push tokens, and sends the notifications to Expo's push service in chunks. Failed jobs retry with backoff.",
  },
  {
    title: "Receipts are checked later",
    body: "Fifteen minutes on, a second job reads Expo's delivery receipts and records what was delivered and what failed.",
  },
  {
    title: "The memo is read",
    body: "Tapping the notification opens the memo. TanStack Query caches the inbox, and saving a memo updates the screen before the server confirms.",
  },
];

export const decisions: Decision[] = [
  {
    title: "Feature-based folders in every app",
    body: "Each feature owns its api, hooks, types, schemas, components and screens behind a barrel file, so a feature can be read, moved or deleted as a unit.",
  },
  {
    title: "Multi-tenant from the first table",
    body: "Members, departments and memos all carry an institution id, so one deployment serves many institutions without their data mixing.",
  },
  {
    title: "Background jobs for anything slow",
    body: "Push fan-out and receipt checks run on a queue with retries, instead of inside the request that published the memo.",
  },
  {
    title: "Verified sign-up with one-time codes",
    body: "New accounts confirm their email with a short code, and reset codes are limited in how many guesses they allow.",
  },
  {
    title: "Cookie sessions on the web, tokens on mobile",
    body: "The admin portal proxies API calls through Next.js so the session stays in an HTTP-only cookie; the app keeps its tokens in secure storage.",
  },
  {
    title: "Validation on both ends",
    body: "Zod checks forms on the client and every request on the server, so bad input is caught early and never trusted.",
  },
];

export const repoTree = `notify/
├── apps/
│   ├── api/          NestJS API
│   ├── mobile/       Expo app
│   ├── admin/        admin portal
│   ├── super-admin/  owner portal
│   └── web/          this site
├── turbo.json        task pipeline
└── pnpm-workspace.yaml`;

export const featureTree = `src/features/memos/
├── api/          requests to the API
├── hooks/        TanStack Query hooks (own the cache)
├── types/
├── schemas/      Zod form schemas
├── components/
├── screens/
└── index.ts      public exports`;
