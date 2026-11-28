<p align="center">
  <img src="docs/design/assets/nimeche-logo.svg" width="130" alt="NiMechE-SF, Tech-U">
</p>

<h1 align="center">NiMechE-SF Member Platform</h1>

<p align="center">
  The member platform for the <strong>Nigerian Institution of Mechanical Engineers Student Forum (NiMechE-SF)</strong><br>
  at <strong>Abiola Ajimobi Technical University (AATU)</strong>, also known as Tech-U, Ibadan.
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Prisma" src="https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white">
  <img alt="Neon Postgres" src="https://img.shields.io/badge/Neon-Postgres-00E599?logo=postgresql&logoColor=white">
  <img alt="Auth.js" src="https://img.shields.io/badge/Auth.js-v5-000000?logo=auth0&logoColor=white">
  <img alt="Status" src="https://img.shields.io/badge/status-in%20development-EE7623">
</p>

---

## What this is, in plain words

NiMechE-SF runs plant visits, workshops, CAD clinics and design competitions for Mechanical and
Mechatronics students at Tech-U. Today that all lives in a WhatsApp group: the attendance list is a
photograph of a sign-in sheet, certificates are a designer's afternoon, and when a member graduates
their record leaves with them.

This platform replaces that with something durable. **A member takes part; the platform keeps the
record.** Attendance is captured at the door, certificates are issued automatically and carry a code
an employer can check years later, and the skills a member has actually practised are worked out
from what they did rather than typed into a form.

It covers four areas:

| Area                    | Who uses it          | What it does                                                                                                                                             |
| ----------------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Public site**         | Anyone, signed out   | What the branch is, what is on, photographs and video from past events, and a page where an employer checks a certificate code without making an account |
| **Joining**             | Prospective members  | Five fields: name, Tech-U email, password, department, level. An executive approves against the department roll                                          |
| **Fresher support**    | Incoming students    | A shareable `/freshers` signup asking for name, WhatsApp number, and department, private issue follow-up, direct contact links, and an executive-shared queue |
| **Member dashboard**    | Members              | What is next, certificates earned, the skills they have built, their full participation record                                                           |
| **Executive dashboard** | The branch executive | Approving members, running events, capturing attendance at the door with no network, issuing a cohort's certificates in one action                       |

> **Scope note.** This is one branch at one university, a few hundred members — not the national
> institution. That shapes the build: registration never asks which school you attend (the email
> domain answers it), screens are designed for hundreds of rows rather than thousands, and because
> the whole membership turns over in about four years, **graduating without losing your record is a
> core feature, not an edge case.**

## The one rule that outranks the others

**It has to be effortless for people who do not consider themselves technical.** Nobody involved is
obliged to use this — they all have a working alternative in the WhatsApp group — so the platform
has to be _easier_ than the thing it replaces, not merely more capable.

That is **G0**, and it is written as measurable budgets rather than a slogan:

- **≤5 fields** to sign up
- **≤2 taps** to register for an event from a shared link
- **0 actions** to receive a certificate, or to have a skill recorded
- **0 accounts** to verify a certificate or submit an opportunity
- **≤5 minutes** to check in 100 people at the door, with no mobile data

A flow that exceeds its budget is not finished. [Design plan §1.1](docs/design/DESIGN_PLAN.md) sets
the budgets, [dev plan §1.1](docs/dev/DEV_PLAN.md) commits to the engineering that makes them
possible, and dev plan §9.5 gates them in CI.

## Tech stack

| Layer       | Choice                                                      | Why this one                                                                                                                                    |
| ----------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework   | **Next.js 16** (App Router) + **React 19** + **TypeScript** | Server-rendered public pages for visibility, a client-rendered portal behind auth, one language across the whole codebase                       |
| Styling     | **Tailwind CSS 4** driven by `docs/design/tokens.css`       | Utilities resolve to design tokens, so the token file stays authoritative                                                                       |
| Components  | **shadcn/ui** (Radix primitives)                            | Source you own and can edit, not a dependency you fight                                                                                         |
| Database    | **PostgreSQL** on **Neon**                                  | Member records are the asset; they belong somewhere with real foreign keys. Neon scales to zero, so an idle branch costs nothing between events |
| Data access | **Prisma 6**                                                | Typed schema, generated client, migrations readable in review                                                                                   |
| Auth        | **Auth.js v5** (NextAuth) — Tech-U email + password         | In the repo, not behind a dashboard. Sessions in a signed cookie, members in our own schema, no per-user pricing. See below                     |
| Validation  | **Zod 4**                                                   | One schema shared by the form and the server action                                                                                             |
| Charts      | **Recharts** with the validated token palettes              | Chart colour comes from `--chart-*`, never a library default                                                                                    |
| Testing     | **Vitest** (unit), **Playwright** (E2E, desktop + mobile)   |                                                                                                                                                 |
| Hosting     | **Vercel** (app) + **Neon** (data)                          | Zero-ops deploys, preview per pull request, free tier on both                                                                                   |

> **Next.js version floor:** keep Next.js at **16.4.3 or newer** (currently pinned to 16.4.6). Earlier 16.3.x releases fail Turbopack builds when Google Fonts intermittently returns extensionless `/l/font?kit=…` URLs — the failure appears as `Can't resolve '@vercel/turbopack-next/internal/font/google/font'` ([vercel/next.js#99114](https://github.com/vercel/next.js/issues/99114)). The fix was backported in 16.4.3.

**Authentication is email and password, and the email is the Tech-U address.** Join also collects a
matric number in the school's standard format; an executive verifies it during approval. The email
domain identifies the institution, and the matric number ties the account to the student's school
record. An emailed link survives in exactly one place: forgetting the password.

## Getting started

**You need:** [Node.js 22+](https://nodejs.org), npm 10+, and a free [Neon](https://neon.tech)
project. No local Postgres install required — Neon hosts it.

```bash
git clone https://github.com/Kolade-dotcom/nimeche-platform.git
cd nimeche-platform
npm install
```

Copy the environment template and fill it in. The two connection strings come from the Neon
dashboard under _Connection Details_ — `DATABASE_URL` is the **pooled** one (its host contains
`-pooler`), `DIRECT_URL` is the direct one that migrations need. Generate `AUTH_SECRET` with
`npx auth secret`:

```bash
cp .env.example .env.local
```

One file is enough. The app, `prisma.config.ts` and `prisma/seed.ts` all read `.env.local` first
and `.env` second, which is the order Next.js uses.

A variable already set in the real environment beats both — neither Next.js nor dotenv overwrites
one. That is what you want in production, and it catches people out locally: set `DATABASE_URL` in
a hosted dev container or a CI job and the `.env.local` on disk is quietly ignored, whatever it
says. `npx prisma db push` prints the host it is about to write to; read that line before assuming
which database you are on.

Push the schema to your database:

```bash
npm run db:push
```

Incoming students can use `/freshers` with their name, WhatsApp number, and department, before they have a matric number or school email. Their
requests, inquiries, complaints, and other messages appear together in the executive dashboard at
`/exco/freshers`, where executives can update each message's follow-up status. The fresher page
keeps an access cookie in the browser used at signup; it lasts 30 days. The contact cards on
`/freshers/help` use the contacts saved on the Fresher support page in the Exco dashboard. The
president and executive support numbers are prefilled; the staff adviser number can be left blank
until it is available.

Seed the reference skills and role definitions used by the app:

```bash
npm run db:seed
```

The seed command does not create sample accounts, events, attendance, certificates or
opportunities. Add real records through the app's executive screens.

Start the dev server:

```bash
npm run dev
```

Open <http://localhost:3000>.

> **Never commit `.env` or `.env.local`.** Both are gitignored. Anything named `NEXT_PUBLIC_*` is
> compiled into the browser bundle and is public by definition — a database URL or `AUTH_SECRET`
> must never be one.
>
> **Email works without a key.** With no `RESEND_API_KEY`, confirmation and reset messages are
> printed to the server console with the link in them, so the whole flow is testable before anyone
> signs up for Resend.

### The Neon CLI (optional)

The repo is set up for Neon's CLI, which is worth installing if you administer the database rather
than just connect to it:

```bash
npm i -g neon@latest
neon auth                                              # opens a browser
neon link --project-id <your-project-id> --branch production -y
```

Three things are already committed, so they need no setup:

| File              | What it is                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| `neon.ts`         | The Neon **project's** configuration — which Neon services are on, how branches expire. Not the schema  |
| `.mcp.json`       | Points Claude Code at Neon's MCP server. It signs in through your browser; no key is stored in the repo |
| `.claude/skills/` | Neon's own guidance for coding agents, pinned in `skills-lock.json`                                     |

`neon.ts` is not a migration path. Tables, columns and indexes are Prisma's — `prisma/schema.prisma`
applied with `npm run db:push`. `neon config apply` sets the Neon project up around that.

One trap: `neon deploy` pulls the branch's connection strings into `.env`, and `.env.local` is read
first. A stale `.env.local` will quietly win.

## Scripts

| Command              | What it does                                    |
| -------------------- | ----------------------------------------------- |
| `npm run dev`        | Start the development server on :3000           |
| `npm run build`      | Production build                                |
| `npm run start`      | Serve the production build                      |
| `npm run lint`       | ESLint                                          |
| `npm run typecheck`  | TypeScript, no emit                             |
| `npm run format`     | Prettier, with Tailwind class sorting           |
| `npm run test`       | Unit tests (Vitest)                             |
| `npm run e2e`        | End-to-end tests (Playwright, desktop + mobile) |
| `npm run db:push`    | Push the Prisma schema to the database          |
| `npm run db:migrate` | Create and apply a migration                    |
| `npm run db:studio`  | Browse the database in Prisma Studio            |
| `npm run db:seed`    | Seed development data                           |

## How the project is laid out

```
src/
  app/
    (public)/           The public site — its own header and footer
    (auth)/             Sign in, join, and the way back in after a forgotten password
      actions.ts        Server actions for all four auth flows
    (member)/           Everything behind /me — dashboard, events, certificates,
                        skills and profile
    auth/               Callback for emailed links, and sign-out
    globals.css         Imports the design tokens, maps them onto shadcn and Tailwind
  components/
    ui/                 shadcn components (yours to edit — not a dependency)
    member/             The member shell — sidebar, topbar, phone bar — and its pieces
    brand-mark.tsx      The crest, with its full-colour and knockout treatments
    auth-shell.tsx      The two-panel auth layout
    password-field.tsx  One field, with a Show toggle. No confirm box
    segmented-field.tsx Department and level, as buttons rather than a dropdown
  lib/
    db.ts               Prisma client singleton
    format.ts           Dates, initials and the wording for a deadline
    member/             The signed-in member, and every read the /me pages make
    env.ts              Environment variables, validated on first use
    auth/               Password hashing, single-use email and reset tokens
    email.ts            Transactional email — prints to the console with no API key
    validation/         Zod schemas shared by the form and the server action
  auth.ts               Auth.js instance — the credentials provider
  auth.config.ts        The edge-safe half, shared with the proxy
  proxy.ts              Runs before every request: session check and redirects
prisma/
  schema.prisma         Data model (built out table by table)
  seed.ts               Reference skill and role definitions; no sample accounts or activity
docs/
  design/               Design plan, tokens, 16 built screens, the 81-artboard canvas
  dev/                  Development plan
e2e/                    Playwright specs
```

## How styling works, and why it is set up this way

This is the part worth understanding before writing a component.

**`docs/design/tokens.css` is the single source of truth for every colour, type size, space and
radius.** It is not copied into the app — `src/app/globals.css` imports it directly, so there is
exactly one definition of every value:

```
docs/design/tokens.css  ──imported by──▶  src/app/globals.css
                                              │
                                              ├─ maps tokens onto shadcn's vocabulary
                                              │    (--card, --muted, --ring …)
                                              │
                                              └─ @theme inline exposes them as utilities
                                                   (bg-surface, text-muted-foreground …)
```

The practical consequences:

- **A shadcn `<Button>` is branded by construction.** Nobody has to remember the brand green; it is
  what `bg-primary` already resolves to.
- **Changing a colour is a one-line edit in `tokens.css`**, and it moves everywhere at once.
- **Both themes come free.** `tokens.css` defines light and dark independently — dark is a designed
  theme, not an inversion — and handles `prefers-color-scheme` as well as an explicit choice. Write
  `bg-surface`, get the right answer in both.
- **Contrast is already verified** against WCAG 2.1 AA (design plan §3.4). If you introduce a colour
  outside the tokens, it is not verified any more.

Two hard rules the tokens encode, worth knowing so you do not trip over them:

> Never `#EE7623` (brand orange) as text on a light background — it measures 2.9:1. Use
> `text-accent-text`.
> Never brand green as body text on white — 4.45:1. Use it for surfaces and large type.

### Adding a shadcn component

```bash
npx shadcn@latest add <component>
```

`components.json` is configured, so new components land in `src/components/ui/` already wired to the
tokens. They are ordinary source files — edit them freely.

## Design

The interface is designed before it is built. Three places to look:

- **[`docs/design/screens/`](docs/design/screens/)** — 16 responsive screens, one self-contained
  HTML file each, covering all four areas. Open `index.html` for a contact sheet of the lot. These
  are what gets built against, and what gets imported into Figma.
- **[`docs/design/DESIGN_PLAN.md`](docs/design/DESIGN_PLAN.md)** — goals and friction budgets,
  brand, colour in both themes, typography, components, information architecture, accessibility
  commitments, certificate design, plain-language rules.
- **[`docs/design/canvas/`](docs/design/canvas/)** — 81 reference artboards covering the empty
  states, errors and after-review screens the 16 do not show.

## Planning documents

Planning is split in two, with a clean boundary: the design plan says _what the platform is_, the
dev plan says _how it gets built_. Where they overlap, the design plan states the requirement and
the dev plan states the enforcement.

| Document                                                       | Answers                                                                                                                                                                                                                    |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **[`docs/design/DESIGN_PLAN.md`](docs/design/DESIGN_PLAN.md)** | Goals and the friction budget, brand and colour (light + dark), typography, theming, component library, information architecture, key screens, accessibility, data visualisation, certificate design, plain-language rules |
| **[`docs/design/tokens.css`](docs/design/tokens.css)**         | The implementable token layer — every colour, type, space, shape and motion value for both themes                                                                                                                          |
| **[`docs/dev/DEV_PLAN.md`](docs/dev/DEV_PLAN.md)**             | Architecture, stack and the alternatives rejected, data model, subsystems, auth, API conventions, security and NDPA compliance, CI and testing, delivery phases, running cost, continuity, risk                            |

## Status

**The MVP is in progress.** The public site, authentication, member area and executive console now
cover the main account, event, attendance, certificate, opportunity, gallery and project flows.

| Built                | Route              |
| -------------------- | ------------------ |
| Homepage             | `/`                |
| Sign in              | `/sign-in`         |
| Create account       | `/join`            |
| Forgot password      | `/forgot-password` |
| Check your email     | `/check-email`     |
| Expired link         | `/link-expired`    |
| Set a new password   | `/reset-password`  |
| Confirm your address | `/verify-email`    |
| Sign out (POST only) | `/sign-out`        |
| Member dashboard     | `/me`              |
| My events            | `/me/events`       |
| My certificates      | `/me/certificates` |
| My skills            | `/me/skills`       |
| My profile           | `/me/profile`      |
| Public events        | `/events`          |
| Event details        | `/events/[slug]`   |
| Public gallery       | `/gallery`         |
| Public opportunities | `/opportunities`   |
| Certificate check    | `/verify/[code]`   |
| Executive console    | `/exco`            |
| Executive projects   | `/exco/projects`   |
| Tech Admin panel     | `/admin`           |
| Public projects      | `/projects`        |

`/exco` is the operational dashboard for Executive and President roles. The separate
`/admin` panel is for Tech Admins only and is intentionally absent from site navigation; hiding the
link is only a convenience, while role checks on the route enforce access. Sign out and back in once
after this role separation is deployed so the session receives the updated dashboard permissions.

`src/proxy.ts` runs before every request: it sends a signed-out visitor asking for `/me`, `/exco` or
`/admin` to sign-in carrying where they were going, and keeps a signed-in member off the auth
screens. Auth.js writes that destination as an absolute `?callbackUrl=`; the sign-in page accepts
either that or a plain `?next=` path and normalises both, refusing anything pointing off-site. The
destination survives the round trip because the two-tap budget for an event link shared in WhatsApp
only holds if it does.

Everything under `/me` reads the database — events, attendance, certificates, derived skills and
the member's own record. Nothing on those pages is hard-coded sample activity. An empty dashboard
means no corresponding real records have been added yet. `prisma/seed.ts` creates only the
reference skills and role definitions required by the app.

Authentication and member flows have end-to-end coverage against a real database (`npm run e2e:db`).
The public and executive feature set is still being completed and needs broader workflow coverage.

The next MVP gaps are member CSV import, event feedback and assessment, registration reminders,
reporting/analytics, and the remaining public information pages (news and resources). Project and
opportunity workflows also need to be rounded out. Offline attendance needs a real event pilot
before it is considered launch-ready. The responsive references in `docs/design/screens/` and the
broader state canvas in `docs/design/canvas/` remain the visual source for those screens.

Outstanding:

- **A square icon mark** for favicons, app icons and avatars. The full crest stops being legible
  below about 40px, so it cannot serve as a favicon (design plan §2.2).
- **Branding sign-off from the national body** — it decides whether a certificate carries weight
  outside Tech-U.
- **What happens to a member at graduation**, which at branch scale is the main event, not an edge
  case.
- **Whether the departments will share their student rolls.** Until then, members enter a matric
  number at sign-up and an executive verifies it during approval.

Open questions are tracked in design plan §17 (they change the interface) and dev plan §13 (they
change the build).

## Contributing

Before opening a pull request:

```bash
npm run lint && npm run typecheck && npm run test && npm run build
```

Two conventions that matter more than style:

1. **Plain words in the interface.** Not "authenticate" but "sign in"; not "credential issuance" but
   "certificates". This applies to buttons, headings, empty states, emails and error messages alike.
2. **Every error says what to do next.** An error naming an internal state — `sync failed`,
   `constraint violation` — is a defect, and the person who writes the endpoint writes its error
   copy.
