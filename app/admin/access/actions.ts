"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ADMIN_TEAM_NAME, ADMIN_TEAM_SLUG, findAdminTeam, teamRole } from "@/lib/admin-team";
import { auth } from "@/lib/auth/server";
import { isAdmin } from "@/lib/students";

export type TeamState = { error?: string; notice?: string } | null;

async function signedIn() {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/");
  return session.user;
}

/** Owners and admins of the team may manage it; plain members may not. */
async function manager() {
  const user = await signedIn();
  const teamId = await findAdminTeam();
  const role = teamId && (await teamRole(teamId, user.id));
  if (!teamId || (role !== "owner" && role !== "admin")) return undefined;
  return { user, teamId };
}

export async function setUpTeam(): Promise<void> {
  const user = await signedIn();
  if ((await findAdminTeam()) || !(await isAdmin(user.id))) redirect("/admin/access");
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
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a full email address." };
  const { error } = await auth.organization.inviteMember({
    email,
    role: "admin",
    organizationId: allowed.teamId,
    resend: true,
  });
  if (error) {
    console.error("Admin invitation failed", error);
    return { error: error.message || "The invitation could not be sent. Try again in a minute." };
  }
  revalidatePath("/admin/access");
  return { notice: `Invitation sent to ${email}. It works for 48 hours.` };
}

export async function cancelInvite(form: FormData): Promise<void> {
  if (!(await manager())) redirect("/admin/access");
  const { error } = await auth.organization.cancelInvitation({ invitationId: String(form.get("invitationId")) });
  if (error) console.error("Cancelling an invitation failed", error);
  revalidatePath("/admin/access");
}

export async function removeAdmin(form: FormData): Promise<void> {
  const allowed = await manager();
  if (!allowed) redirect("/admin/access");
  const { error } = await auth.organization.removeMember({
    memberIdOrEmail: String(form.get("memberId")),
    organizationId: allowed.teamId,
  });
  if (error) console.error("Removing an admin failed", error);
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
