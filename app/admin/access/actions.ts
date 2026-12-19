"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  ADMIN_TEAM_NAME,
  ADMIN_TEAM_SLUG,
  adminAccess,
  deleteGrant,
  findAdminTeam,
  findGrant,
  findInvite,
  findMember,
  saveGrant,
  teamRole,
  type AdminAccess,
} from "@/lib/admin-team";
import { auth } from "@/lib/auth/server";
import { sql } from "@/lib/database";
import { MAX_INSTITUTION_CHARACTERS, resolveInstitution, tidy } from "@/lib/students";

export type TeamState = { error?: string; notice?: string } | null;

async function signedIn() {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/");
  return session.user;
}

/** Team owners and admins with access may manage admins, each within their own scope. */
async function manager() {
  const user = await signedIn();
  const [teamId, access] = await Promise.all([findAdminTeam(), adminAccess(user.id)]);
  const role = teamId && (await teamRole(teamId, user.id));
  if (!teamId || !access || (role !== "owner" && role !== "admin")) return undefined;
  return { user, teamId, access };
}

/** A full admin may change anyone's access; an institution admin only access to their own institution. */
function mayManage(access: AdminAccess, grant: { institutionId: number | null } | undefined) {
  if (access.kind === "full") return true;
  return grant !== undefined && grant.institutionId === access.institutionId;
}

async function isMember(teamId: string, email: string) {
  const rows = await sql`
    select 1 from neon_auth.member m join neon_auth."user" u on u.id = m."userId"
    where m."organizationId"::text = ${teamId} and lower(u.email) = lower(${email})`;
  return rows.length > 0;
}

export async function setUpTeam(): Promise<void> {
  const user = await signedIn();
  const access = await adminAccess(user.id);
  if ((await findAdminTeam()) || access?.kind !== "full") redirect("/admin/access");
  const { error } = await auth.organization.create({
    name: ADMIN_TEAM_NAME,
    slug: ADMIN_TEAM_SLUG,
    keepCurrentActiveOrganization: true,
  });
  if (error) console.error("Admin team setup failed", error);
  revalidatePath("/admin/access");
  redirect("/admin/access");
}

export async function inviteAdmin(_previous: TeamState, form: FormData): Promise<TeamState> {
  const allowed = await manager();
  if (!allowed) return { error: "Only members of the admin team can invite admins." };
  const { user, teamId, access } = allowed;
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a full email address." };
  if (email === user.email.toLowerCase()) return { error: "That is your own email." };

  let institutionId: number | null;
  if (access.kind === "institution") {
    institutionId = access.institutionId;
  } else if (form.get("scope") === "full") {
    institutionId = null;
  } else {
    // A picked institution, or a typed name: an existing one by name or short name, else a new one.
    const typed = tidy(String(form.get("institution") ?? ""));
    const pickedId = Number(form.get("institutionId"));
    if (!typed) return { error: "Choose the institution this admin will look after, or type a new one." };
    if (typed.length > MAX_INSTITUTION_CHARACTERS) {
      return { error: `Keep the institution name under ${MAX_INSTITUTION_CHARACTERS} characters.` };
    }
    const resolved = await resolveInstitution({ id: Number.isInteger(pickedId) && pickedId > 0 ? pickedId : null, name: typed }, user.id);
    if (!resolved) return { error: "Choose the institution this admin will look after, or type a new one." };
    institutionId = resolved;
    // An institution with its own admin belongs in the list students search, even if a student typed it first.
    await sql`update institutions set is_listed = true where id = ${institutionId}`;
  }

  const previous = await findGrant(email);
  if (previous && !mayManage(access, previous)) {
    return { error: "This email already has admin access that you can't change." };
  }
  await saveGrant(email, institutionId, user.id);
  revalidatePath("/admin/access");

  if (await isMember(teamId, email)) return { notice: `${email} is already an admin. Their access is updated.` };

  const { error } = await auth.organization.inviteMember({ email, role: "admin", organizationId: teamId, resend: true });
  if (error) {
    console.error("Admin invitation failed", error);
    if (previous) await saveGrant(email, previous.institutionId, user.id);
    else await deleteGrant(email);
    return { error: error.message || "The invitation could not be sent. Try again in a minute." };
  }
  return { notice: `Invitation sent to ${email}. It works for 48 hours.` };
}

export async function cancelInvite(form: FormData): Promise<void> {
  const allowed = await manager();
  if (!allowed) redirect("/admin/access");
  const email = await findInvite(allowed.teamId, String(form.get("invitationId")));
  if (!email || !mayManage(allowed.access, await findGrant(email))) redirect("/admin/access");
  const { error } = await auth.organization.cancelInvitation({ invitationId: String(form.get("invitationId")) });
  if (error) console.error("Cancelling an invitation failed", error);
  else if (!(await isMember(allowed.teamId, email))) await deleteGrant(email);
  revalidatePath("/admin/access");
}

export async function removeAdmin(form: FormData): Promise<void> {
  const allowed = await manager();
  if (!allowed) redirect("/admin/access");
  const member = await findMember(allowed.teamId, String(form.get("memberId")));
  if (!member || member.role === "owner" || member.userId === allowed.user.id) redirect("/admin/access");
  if (!mayManage(allowed.access, await findGrant(member.email))) redirect("/admin/access");
  const { error } = await auth.organization.removeMember({
    memberIdOrEmail: String(form.get("memberId")),
    organizationId: allowed.teamId,
  });
  if (error) console.error("Removing an admin failed", error);
  else await deleteGrant(member.email);
  revalidatePath("/admin/access");
}

export async function answerInvite(_previous: TeamState, form: FormData): Promise<TeamState> {
  await signedIn();
  const invitationId = String(form.get("invitationId"));
  if (form.get("answer") === "decline") {
    const { error } = await auth.organization.rejectInvitation({ invitationId });
    if (error) return { error: error.message || "The invitation could not be declined." };
    redirect("/practice");
  }
  const { error } = await auth.organization.acceptInvitation({ invitationId });
  if (error) return { error: error.message || "The invitation could not be accepted. It may have expired." };
  redirect("/admin");
}
