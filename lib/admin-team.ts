import { sql } from "./database";

/** Admins are members of this Neon Auth organization. Neon emails the invitations; admin_grants says what each may see. */
export const ADMIN_TEAM_SLUG = "nsct-admins";
export const ADMIN_TEAM_NAME = "NSCT admins";

export type AdminAccess =
  | { kind: "full" }
  | { kind: "institution"; institutionId: number; institutionName: string };

/**
 * Full access: role admin on the account, the team's owner, or a team member granted full access.
 * Institution access: a team member granted one institution. A team member with no grant gets nothing.
 */
const ACCESS_SELECT = `
  case
    when u.role = 'admin' or m.role = 'owner' then 'full'
    when m.id is not null and g.email is not null and g.institution_id is null then 'full'
    when m.id is not null and g.institution_id is not null then 'institution'
  end as "accessKind",
  g.institution_id as "accessInstitutionId",
  gi.name as "accessInstitutionName"`;

const ACCESS_JOINS = `
  left join neon_auth.member m on m."userId" = u.id
    and m."organizationId" = (select id from neon_auth.organization where slug = '${ADMIN_TEAM_SLUG}')
  left join admin_grants g on g.email = lower(u.email)
  left join institutions gi on gi.id = g.institution_id`;

type AccessRow = { accessKind: string | null; accessInstitutionId: number | null; accessInstitutionName: string | null };

export function toAccess(row: AccessRow | undefined): AdminAccess | null {
  if (row?.accessKind === "full") return { kind: "full" };
  if (row?.accessKind === "institution" && row.accessInstitutionId !== null) {
    return { kind: "institution", institutionId: row.accessInstitutionId, institutionName: row.accessInstitutionName ?? "" };
  }
  return null;
}

/** One query for the student's saved details and their admin access. */
export async function findStudentAndAccess(userId: string) {
  const rows = await sql.query(
    `select s.user_id as "userId", s.name, s.institution_id as "institutionId", i.name as "institutionName", ${ACCESS_SELECT}
     from neon_auth."user" u
     left join students s on s.user_id = u.id::text
     left join institutions i on i.id = s.institution_id
     ${ACCESS_JOINS}
     where u.id::text = $1`,
    [userId],
  );
  return rows.at(0) as
    | (AccessRow & { userId: string | null; name: string; institutionId: number; institutionName: string })
    | undefined;
}

export async function adminAccess(userId: string) {
  const rows = await sql.query(`select ${ACCESS_SELECT} from neon_auth."user" u ${ACCESS_JOINS} where u.id::text = $1`, [userId]);
  return toAccess(rows.at(0) as AccessRow | undefined);
}

/** Whether this admin may see a student whose saved institution is institutionId (null: no details saved). */
export function canSeeInstitution(access: AdminAccess | null, institutionId: number | null) {
  if (!access) return false;
  return access.kind === "full" || access.institutionId === institutionId;
}

export type TeamMember = {
  memberId: string;
  userId: string;
  name: string;
  email: string;
  role: string;
  joined: Date;
  scopeId: number | null;
  scopeName: string | null;
  hasGrant: boolean;
};
export type PendingInvite = {
  id: string;
  email: string;
  inviter: string | null;
  expires: Date;
  scopeId: number | null;
  scopeName: string | null;
  hasGrant: boolean;
};

export async function findAdminTeam() {
  const rows = await sql`select id::text as id from neon_auth.organization where slug = ${ADMIN_TEAM_SLUG}`;
  return rows.at(0)?.id as string | undefined;
}

export async function teamRole(teamId: string, userId: string) {
  const rows = await sql`
    select role from neon_auth.member where "organizationId"::text = ${teamId} and "userId"::text = ${userId}`;
  return rows.at(0)?.role as string | undefined;
}

export async function listTeam(teamId: string) {
  const [members, invites] = await Promise.all([
    sql`
      select m.id::text as "memberId", u.id::text as "userId", coalesce(s.name, u.name) as name, u.email, m.role,
        m."createdAt" as joined, g.institution_id as "scopeId", gi.name as "scopeName", g.email is not null as "hasGrant"
      from neon_auth.member m
      join neon_auth."user" u on u.id = m."userId"
      left join students s on s.user_id = u.id::text
      left join admin_grants g on g.email = lower(u.email)
      left join institutions gi on gi.id = g.institution_id
      where m."organizationId"::text = ${teamId}
      order by m."createdAt"`,
    sql`
      select i.id::text as id, i.email, coalesce(s.name, u.name) as inviter, i."expiresAt" as expires,
        g.institution_id as "scopeId", gi.name as "scopeName", g.email is not null as "hasGrant"
      from neon_auth.invitation i
      left join neon_auth."user" u on u.id = i."inviterId"
      left join students s on s.user_id = u.id::text
      left join admin_grants g on g.email = lower(i.email)
      left join institutions gi on gi.id = g.institution_id
      where i."organizationId"::text = ${teamId} and i.status = 'pending' and i."expiresAt" > now()
      order by i."createdAt" desc`,
  ]);
  return { members: members as TeamMember[], invites: invites as PendingInvite[] };
}

export async function findGrant(email: string) {
  const rows = await sql`select institution_id as "institutionId" from admin_grants where email = lower(${email})`;
  return rows.at(0) as { institutionId: number | null } | undefined;
}

export async function saveGrant(email: string, institutionId: number | null, grantedBy: string) {
  await sql`
    insert into admin_grants (email, institution_id, granted_by) values (lower(${email}), ${institutionId}, ${grantedBy})
    on conflict (email) do update set institution_id = excluded.institution_id, granted_by = excluded.granted_by, created_at = now()`;
}

export async function deleteGrant(email: string) {
  await sql`delete from admin_grants where email = lower(${email})`;
}

export async function findInvite(teamId: string, invitationId: string) {
  const rows = await sql`
    select email from neon_auth.invitation where id::text = ${invitationId} and "organizationId"::text = ${teamId}`;
  return rows.at(0)?.email as string | undefined;
}

export async function findMember(teamId: string, memberId: string) {
  const rows = await sql`
    select m.role, m."userId"::text as "userId", u.email
    from neon_auth.member m join neon_auth."user" u on u.id = m."userId"
    where m.id::text = ${memberId} and m."organizationId"::text = ${teamId}`;
  return rows.at(0) as { role: string; userId: string; email: string } | undefined;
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
