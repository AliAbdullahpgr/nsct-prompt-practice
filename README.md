<div align="center">

# NSCT Prompt Practice

<br/>

[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://neon.tech/)
[![Live site](https://img.shields.io/badge/Live_site-nsct--prompt--practice.vercel.app-B3214F?style=flat-square)](https://nsct-prompt-practice.vercel.app)
[![GitHub stars](https://img.shields.io/github/stars/AliAbdullahpgr/nsct-prompt-practice?style=flat-square&logo=github)](https://github.com/AliAbdullahpgr/nsct-prompt-practice/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/AliAbdullahpgr/nsct-prompt-practice?style=flat-square&logo=github)](https://github.com/AliAbdullahpgr/nsct-prompt-practice/network/members)

<br/>

**Timed NSCT 2027 prompt-writing practice, marked against HEC's published rubric**

Unofficial student practice for Part B. Not connected to HEC.

<br/>

[Overview](#overview) &nbsp;•&nbsp; [Screenshots](#screenshots) &nbsp;•&nbsp; [Features](#features) &nbsp;•&nbsp; [Tech Stack](#tech-stack) &nbsp;•&nbsp; [Quick Start](#quick-start) &nbsp;•&nbsp; [Contributing](#contributing)

</div>

---

## Overview

NSCT Prompt Practice is a web app for the prompt-writing task in Pakistan's National Skills Competency Test (NSCT) 2027. A student reads a messy public-system scenario, writes one prompt in 30 minutes, and receives a mark out of 100 with their own words quoted as evidence.

The live site is at [https://nsct-prompt-practice.vercel.app](https://nsct-prompt-practice.vercel.app). Marking follows sections 3.2.4 and 3.2.5 of HEC's *NSCT 2027: Framework, Design and Specification*. DeepSeek V4.1 Flash reports which rubric indicators are present; the app then checks every quote against the student's text and computes levels, marks, and the band.

The app is built for classroom practice in Multan: students save a name and institution, admins review results by campus, and usage limits keep the marking bill bounded.

## Screenshots

<div align="center">

| Home and sign-in | Scenario list |
| --- | --- |
| ![Home and sign-in](docs/screenshots/home.png) | ![Scenario list](docs/screenshots/practice.png) |
| **Timed prompt sheet** | **Marked report** |
| ![Timed prompt sheet](docs/screenshots/test.png) | ![Marked report](docs/screenshots/report.png) |
| **Admin results** | **Admin team** |
| ![Admin results](docs/screenshots/admin.png) | ![Admin team](docs/screenshots/admin-access.png) |

</div>

## Features

### Practice

- **Four HEC-style scenarios**, including HEC's official Sailaab Alert flood-warning sample, plus heatwave, land-records, and blood-bank papers
- **30-minute clock** that starts when a scenario is opened, with the draft kept in the browser
- **300-word minimum** and a 12,000-character cap before a prompt can be submitted
- **Random scenarios** drawn from the least-used settings in `lib/scenarios/settings.ts`, written by the model with hidden marking notes, then shared with every signed-in student

### Marking

- **One model pass** in `lib/marker.ts`: the judge names present indicators and quotes the student's words
- **Quote check** in `lib/scoring.ts`: a quote that is not in the student's text is dropped, so invented evidence earns nothing
- **Level rules** from HEC: each criterion scores 0 to 4; a count that reaches a level still needs the required indicators, otherwise the script keeps the highest level it fully meets
- **Bands**: Distinguished from 80, Proficient from 65, Competent from 50, otherwise Not yet competent
- **Report flags** for off-topic scripts, examiner-directed text, heavy copying from the scenario, low marker confidence, and scores within 3 marks of a band boundary
- **Calibration**: `npm run calibrate` marks HEC's weak and strong sample answers, which HEC scores at about 15 and 100

### Accounts

- **Email sign-up and sign-in**, plus Google, through Neon Auth
- **Email confirmation** for new password accounts: Neon Auth sends a code before the first sign-in
- **Profile once**: after sign-in, a student saves a name and institution at `/profile` before practising
- **Institution picker** over listed Multan universities and campuses; a typed short name such as `BZU` matches the listed campus, and an unlisted name is stored for the admin

### Admin

- **Admin access** for members of the Neon Auth organization `nsct-admins`, or for an account whose `role` in `neon_auth.user` is `admin`
- **Full admins** see every institution, student, marked test, average, and best mark at `/admin`
- **Institution admins** see only students who chose that institution, and can invite, cancel, or remove admins for the same institution
- **Team setup** at `/admin/access`: the first admin becomes owner; later admins join by invitation email, or from a pending invitation shown on the Scenarios page
- **Scope stored** in `admin_grants`; a team member with no grant gets no access
- **Browser organization routes blocked** at `/api/auth/organization/*` so the server-action scope checks cannot be skipped
- **Admins skip the profile form** unless they also want to practise

### Limits

- **30 marked prompts** and **5 random scenarios** for the life of an account
- **Failed AI marking or scenario generation does not count** against those allowances
- **Platform caps** of 500 markings and 150 scenarios in any 24 hours, because one person can open several accounts
- The Scenarios page shows each student how many marked tests and random scenarios remain

## Tech Stack

| Layer | Choice |
| --- | --- |
| **App** | Next.js 16 App Router, React 19, TypeScript |
| **Auth** | Neon Auth (`@neon/auth`) with email, Google, and organizations |
| **Database** | Neon Postgres via `@neondatabase/serverless` |
| **Marking model** | DeepSeek V4.1 Flash through Vercel Token Pass, with the Command Code API as the backup |
| **Validation** | Zod |
| **Tests** | Vitest for scoring and student-name rules |
| **Hosting** | Vercel, region `sin1` |

## Requirements

| | Local development |
| --- | --- |
| **Runtime** | Node.js 22 or later |
| **Database** | A Neon Postgres branch with `schema.sql` applied |
| **Auth** | Neon Auth on the same branch, with invitation email enabled if you use admin invites |
| **Marking** | A Command Code API key from [commandcode.ai/settings/keys](https://commandcode.ai/settings/keys). The $1 Go plan has no API access. To use Vercel Token Pass first, also set `VERCEL_OIDC_TOKEN` |
| **Also needed** | `NEON_AUTH_COOKIE_SECRET` of at least 32 characters, including at `next build` time |

## Quick Start

1. Clone the repository and install dependencies:

```bash
git clone https://github.com/AliAbdullahpgr/nsct-prompt-practice.git
cd nsct-prompt-practice
npm install
```

2. Copy the example env file and fill in the Neon and Command Code values:

```bash
cp .env.example .env.local
```

3. On a new database, run `schema.sql`, then the two safe-to-repeat migrations:

```bash
npx tsx --env-file=.env.local scripts/migrate-students.ts
npx tsx --env-file=.env.local scripts/migrate-admin-grants.ts
```

4. Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Create an account, confirm the email code if Neon Auth asks for one, save a profile, and start a scenario.

Useful checks:

```bash
npm test
npm run lint
npm run build
npm run calibrate
```

`npm test` checks scoring without calling the model. `npm run calibrate` needs a working `COMMANDCODE_API_KEY`, or a `VERCEL_OIDC_TOKEN` from a Vercel team with Token Pass. `npm run build` needs `NEON_AUTH_COOKIE_SECRET`.

## Repository Layout

```text
nsct-prompt-practice/
├── app/                  # Pages, server actions, and API routes
│   ├── admin/            # Institution results and admin-team management
│   ├── api/              # Auth proxy, marking, and scenario generation
│   ├── practice/         # Scenario list and remaining allowances
│   ├── report/           # Marked feedback for one attempt
│   └── test/             # Timed 30-minute answer sheet
├── components/           # Sign-in, profile, exam, and admin UI
├── docs/screenshots/     # Desktop screenshots of the running app
├── lib/                  # Rubric, scoring, limits, auth, and scenarios
│   └── scenarios/        # Built-in papers, generation, and storage
├── public/               # University logo
├── scripts/              # Calibration and one-off table migrations
├── schema.sql            # Attempts, marking runs, students, and admin grants
├── proxy.ts              # Session gate for signed-in routes
└── vercel.json           # Vercel region
```

## Core Components

- `lib/rubric.ts` — HEC criteria C1 to C5, indicator text, and the task brief given to the student
- `lib/marker.ts` — one judge call that returns present indicators, quotes, and short feedback
- `lib/model.ts` — sends model requests to Vercel Token Pass, then once to Command Code if that fails or the allowance is used up
- `lib/scoring.ts` — quote checks, level rules, marks, bands, copy detection, and report flags
- `lib/limits.ts` — 30-minute clock, 300-word minimum, account allowances, and daily platform caps
- `lib/scenarios/` — built-in papers, random generation, and shared storage
- `lib/auth/` — Neon Auth server and browser clients
- `lib/admin-team.ts` — full versus institution admin scope
- `app/practice/page.tsx` — scenario list, allowances, and past tests
- `app/test/[id]/page.tsx` — timed reading and writing sheet
- `app/report/[id]/page.tsx` — mark, band, quoted evidence, and optional re-mark
- `app/admin/` — institution summaries, student histories, and admin invitations
- `scripts/calibrate.ts` — marks HEC's two sample answers after a rubric or model change

To add a built-in scenario, copy a file in `lib/scenarios`, keep the same kinds of conflicts, unknowns, and constraints, write its `markerNotes`, and add it to `SCENARIOS` in `lib/scenarios/index.ts`.

## Contributing

Contributions are welcome.

You can help by:

- reporting bugs with the scenario, the prompt length, and what the report showed
- tightening rubric wording or scoring edge cases, then running `npm test` and `npm run calibrate`
- improving the practice, profile, or admin screens
- adding a HEC-style scenario with marking notes
- sending a focused pull request

If you change the judge prompt, the rubric, or the model, run `npm run calibrate` and compare the weak and strong sample scores with HEC's published marks.

## License

This repository does not include a license file. All rights remain with the author unless a license is added later.

---

<div align="center">

**Made by [Ali Abdullah](https://ali-abdullah-seven.vercel.app)**

Computer Science Department, Muhammad Nawaz Sharif University of Agriculture, Multan

</div>
