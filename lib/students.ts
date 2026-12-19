import { redirect } from "next/navigation";
import { auth } from "./auth/server";
import { IS_ADMIN_SQL } from "./admin-team";
import { sql } from "./database";

export const MAX_NAME_CHARACTERS = 80;
export const MAX_INSTITUTION_CHARACTERS = 120;

export type Institution = { id: number; name: string; shortName: string | null; isListed: boolean };
export type Student = { userId: string; name: string; institutionId: number; institutionName: string };

export function tidy(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

export async function listInstitutions(): Promise<Institution[]> {
  return (await sql`
    select id, name, short_name as "shortName", is_listed as "isListed"
    from institutions where is_listed order by name`) as Institution[];
}

export async function findStudent(userId: string): Promise<Student | undefined> {
  const rows = (await sql`
    select s.user_id as "userId", s.name, s.institution_id as "institutionId", i.name as "institutionName"
    from students s join institutions i on i.id = s.institution_id
    where s.user_id = ${userId}`) as Student[];
  return rows.at(0);
}

/** A typed institution matching a listed one by name or short name uses that one, so the admin sees one row per place. */
export async function resolveInstitution(choice: { id: number | null; name: string }, userId: string) {
  if (choice.id !== null) {
    const rows = await sql`select id from institutions where id = ${choice.id}`;
    if (rows.length > 0) return rows[0].id as number;
  }
  const name = tidy(choice.name);
  if (!name) return undefined;
  const existing = await sql`
    select id from institutions where lower(name) = lower(${name}) or lower(short_name) = lower(${name})
    order by is_listed desc limit 1`;
  if (existing.length > 0) return existing[0].id as number;
  const [created] = await sql`
    insert into institutions (name, is_listed, created_by) values (${name}, false, ${userId})
    on conflict (lower(name)) do update set name = institutions.name
    returning id`;
  return created.id as number;
}

export async function saveStudent(userId: string, name: string, institutionId: number) {
  await sql`
    insert into students (user_id, name, institution_id) values (${userId}, ${name}, ${institutionId})
    on conflict (user_id) do update set name = excluded.name, institution_id = excluded.institution_id, updated_at = now()`;
}

/** The student's details and admin flag in one round trip; student is undefined until details are saved. */
async function findStudentAndRole(userId: string) {
  const rows = await sql.query(
    `select ${IS_ADMIN_SQL} as "isAdmin", s.user_id as "userId", s.name, s.institution_id as "institutionId",
      i.name as "institutionName"
    from neon_auth."user" u
    left join students s on s.user_id = u.id::text
    left join institutions i on i.id = s.institution_id
    where u.id::text = $1`,
    [userId],
  );
  const row = rows.at(0);
  const student = row?.userId ? ({ userId: row.userId, name: row.name, institutionId: row.institutionId, institutionName: row.institutionName } as Student) : undefined;
  return { student, isAdmin: row?.isAdmin === true };
}

export async function isAdmin(userId: string) {
  const rows = await sql.query(`select ${IS_ADMIN_SQL} as "isAdmin" from neon_auth."user" u where u.id::text = $1`, [userId]);
  return rows.at(0)?.isAdmin === true;
}

/** For pages a student uses: signed in, with a name and an institution saved. */
export async function requireStudent() {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/");
  const { student, isAdmin } = await findStudentAndRole(session.user.id);
  if (!student) redirect("/profile");
  return { user: session.user, student, isAdmin };
}
