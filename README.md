# NSCT Part B practice

**Live:** https://nsct-prompt-practice.vercel.app

Timed practice for the prompt-writing task in NSCT 2027. A student picks a scenario, writes one prompt in 30 minutes, and DeepSeek V4.1 Flash marks it against the rubric in HEC's "NSCT 2027: Framework, Design and Specification" (sections 3.2.4 and 3.2.5). It is unofficial and not connected to HEC.

## Run it

You need Node 22 or later and a `.env.local` file with these settings:

- `DATABASE_URL`: the Neon connection string. Run `schema.sql` once on a new database.
- `NEON_AUTH_BASE_URL`: the Neon Auth URL of the same branch.
- `NEON_AUTH_COOKIE_SECRET`: at least 32 random characters.
- `COMMANDCODE_API_KEY`: from https://commandcode.ai/settings/keys. The $1 Go plan has no API access.

Then run `npm install` and `npm run dev`.

## How marking works

`lib/marker.ts` sends the prompt to the model once. The model only says which indicators are present and quotes the student's words for each. `lib/scoring.ts` drops any quote that is not in the student's text, then works out levels, marks and the band. `buildReport` can still average several runs and flag a gap of more than one level, but the site sends one to keep the cost down.

When a count reaches a level but a required indicator is missing, the script gets the highest level whose conditions it fully meets.

`npm run calibrate` marks HEC's two sample answers, which HEC scores at about 15 and 100. Run it after changing the rubric text, the judge prompt or the model. `npm test` checks the scoring rules without calling the model.

## Random scenarios

"Create random scenario" picks one of the least-used topics from `lib/scenarios/settings.ts` and asks the model to write a scenario on it, with marking notes the student never sees (`lib/scenarios/generate.ts`). Each one is stored in `generated_scenarios` and listed for every signed-in user, without the creator's name.

## Accounts

New email accounts must confirm a code sent by Neon Auth before they can sign in. The setting is on the Neon branch, not in this code.

## Students and institutions

After signing in, each student saves their name and institution once at `/profile` before they can practise. Admins are not asked, unless they want to practise too. The institution comes from a searchable list of universities and campuses in Multan (`lib/institutions.ts`), or the student types it. A typed one is saved unlisted, and a typed short name such as "BZU" matches the listed one. `scripts/migrate-students.ts` creates the `institutions` and `students` tables and seeds the list; it is safe to run again.

## Admin

An account is an admin if it is in the "NSCT admins" organization in Neon Auth (slug `nsct-admins`), or its `role` in `neon_auth.user` is `admin`. Admins see an Admin link. At `/admin/access` the first admin sets up the team and becomes its owner; team admins invite others by email. Neon Auth sends the email (the organization plugin's "Send invitation email" setting must be on), and its link opens `/auth/accept-invitation`, where the invitee signs in with that email and accepts. A pending invitation also shows on the Scenarios page, in case the email goes missing.

There are two kinds of admin, stored per invited email in `admin_grants` (`scripts/migrate-admin-grants.ts` creates it). A full admin (no institution) sees everything and invites full or institution admins. An institution admin sees only students who chose that institution, and can only invite, cancel or remove admins for that same institution. The team owner and accounts with role admin are full admins; a team member with no grant gets no access. The browser route `/api/auth/organization/*` is blocked so the scope checks in the server actions can't be skipped. `/admin` lists every institution with its students, marked tests, average and best mark, and leads to each student's tests and reports. Accounts that have not saved their details are grouped under "No institution yet".

## Limits

`lib/limits.ts` allows 30 marked prompts and 5 random scenarios for the life of an account. A prompt needs at least 300 words. The Scenarios page shows each student how many of both they have left, and a marking or scenario that fails because of the AI does not count. The whole app is also capped at 500 markings and 150 scenarios in any 24 hours, because one person can create several accounts.

## Add a scenario

Copy a file in `lib/scenarios`, keep the same kinds of conflicts, unknowns and constraints, write its `markerNotes`, and add it to `SCENARIOS` in `lib/scenarios/index.ts`.
