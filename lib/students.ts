import { notFound, redirect } from "next/navigation";
import { auth } from "./auth/server";
import { adminAccess, findStudentAndAccess, toAccess } from "./admin-team";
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

/** Listed and student-typed institutions, for choosing an institution admin's scope. */
export async function listAllInstitutions(): Promise<Institution[]> {
  return (await sql`
    select id, name, short_name as "shortName", is_listed as "isListed"
    from institutions order by is_listed desc, name`) as Institution[];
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

export async function isAdmin(userId: string) {
  return (await adminAccess(userId)) !== null;
}

/** Anyone who may use the site: an admin, or a student with a name and institution saved. access is null for non-admins. */
export async function requireViewer() {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/");
  const row = await findStudentAndAccess(session.user.id);
  const access = toAccess(row);
  const student: Student | undefined = row?.userId
    ? { userId: row.userId, name: row.name, institutionId: row.institutionId, institutionName: row.institutionName }
    : undefined;
  if (!student && !access) redirect("/profile");
  return { user: session.user, student, name: student?.name ?? session.user.name, access, isAdmin: access !== null };
}

/** For pages that practise: needs saved details. An admin without them is sent to the admin pages instead. */
export async function requireStudent() {
  const viewer = await requireViewer();
  if (!viewer.student) redirect("/admin");
  return { ...viewer, student: viewer.student };
}

/** For admin pages. An admin does not have to study anywhere, so no details are asked for. */
export async function requireAdmin() {
  const viewer = await requireViewer();
  if (!viewer.access) notFound();
  return { ...viewer, access: viewer.access };
}
