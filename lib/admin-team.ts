import { sql } from "./database";

/** Admins are members of this Neon Auth organization. Members invite more admins, and Neon emails the invitation. */
export const ADMIN_TEAM_SLUG = "nsct-admins";
export const ADMIN_TEAM_NAME = "NSCT admins";

/** An account is an admin if it is in the admin team, or was given role admin in neon_auth.user directly. */
export const IS_ADMIN_SQL = `(u.role = 'admin' or exists (
  select 1 from neon_auth.member m join neon_auth.organization o on o.id = m."organizationId"
  where o.slug = '${ADMIN_TEAM_SLUG}' and m."userId" = u.id))`;

export type TeamMember = { memberId: string; userId: string; name: string; email: string; role: string; joined: Date };
export type PendingInvite = { id: string; email: string; inviter: string | null; expires: Date };

export async function findAdminTeam() {
  const rows = await sql`select id::text as id from neon_auth.organization where slug = ${ADMIN_TEAM_SLUG}`;
  return rows.at(0)?.id as string | undefined;
}

/** The signed-in account's role in the admin team: owner, admin, member, or undefined when not in it. */
export async function teamRole(teamId: string, userId: string) {
  const rows = await sql`
    select role from neon_auth.member where "organizationId"::text = ${teamId} and "userId"::text = ${userId}`;
  return rows.at(0)?.role as string | undefined;
}

export async function listTeam(teamId: string) {
  const [members, invites] = await Promise.all([
    sql`
      select m.id::text as "memberId", u.id::text as "userId", coalesce(s.name, u.name) as name, u.email, m.role,
        m."createdAt" as joined
      from neon_auth.member m
      join neon_auth."user" u on u.id = m."userId"
      left join students s on s.user_id = u.id::text
      where m."organizationId"::text = ${teamId}
      order by m."createdAt"`,
    sql`
      select i.id::text as id, i.email, coalesce(s.name, u.name) as inviter, i."expiresAt" as expires
      from neon_auth.invitation i
      left join neon_auth."user" u on u.id = i."inviterId"
      left join students s on s.user_id = u.id::text
      where i."organizationId"::text = ${teamId} and i.status = 'pending' and i."expiresAt" > now()
      order by i."createdAt" desc`,
  ]);
  return { members: members as TeamMember[], invites: invites as PendingInvite[] };
}

/** A pending invitation to the admin team for this email, so it can be accepted even if the email never arrives. */
export async function findPendingInvite(email: string) {
  const rows = await sql`
    select i.id::text as id
    from neon_auth.invitation i join neon_auth.organization o on o.id = i."organizationId"
    where o.slug = ${ADMIN_TEAM_SLUG} and lower(i.email) = lower(${email})
      and i.status = 'pending' and i."expiresAt" > now()
    order by i."createdAt" desc limit 1`;
  return rows.at(0)?.id as string | undefined;
}
