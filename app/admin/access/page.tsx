import Link from "next/link";
import { InviteAdminForm } from "@/components/invite-admin-form";
import { SiteHeader } from "@/components/site-header";
import { findAdminTeam, listTeam, teamRole } from "@/lib/admin-team";
import { adminDate } from "@/lib/admin-format";
import { listAllInstitutions, requireAdmin } from "@/lib/students";
import { cancelInvite, removeAdmin, setUpTeam } from "./actions";

export const metadata = { title: "Admins | Admin | NSCT Part B practice" };

function scopeLabel({ role, hasGrant, scopeName }: { role?: string; hasGrant: boolean; scopeName: string | null }) {
  if (role === "owner") return "Owner, full access";
  if (!hasGrant) return "No access set";
  return scopeName ? `Institution admin: ${scopeName}` : "Full admin";
}

export default async function AccessPage() {
  const session = await requireAdmin();
  const { access } = session;
  const isFull = access.kind === "full";
  const teamId = await findAdminTeam();
  const [role, team, institutions] = await Promise.all([
    teamId ? teamRole(teamId, session.user.id) : undefined,
    teamId ? listTeam(teamId) : undefined,
    isFull ? listAllInstitutions() : [],
  ]);
  const canManage = role === "owner" || role === "admin";
  // An institution admin sees and manages only the admins of their own institution.
  const scopeId = access.kind === "institution" ? access.institutionId : null;
  const inScope = (row: { scopeId: number | null; hasGrant: boolean }) => isFull || (row.hasGrant && row.scopeId === scopeId);
  const members = team?.members.filter(inScope) ?? [];
  const invites = team?.invites.filter(inScope) ?? [];

  return (
    <>
      <SiteHeader name={session.student.name} isAdmin />
      <main className="practice admin">
        <p className="origin">
          <Link href={isFull ? "/admin" : `/admin/institutions/${access.institutionId}`}>
            {isFull ? "Admin" : access.institutionName}
          </Link>
        </p>
        <h1>Admins</h1>
        <p className="lead">
          {isFull
            ? "Full admins see everything. Institution admins see one institution and can only invite admins for it."
            : `You are an institution admin for ${access.institutionName}. You can invite more admins for it.`}
        </p>

        {!team ? (
          isFull ? (
            <section className="notice team-setup">
              <h2>Set up the admin team</h2>
              <p>You become its owner. After that you can invite other admins by email, and they can invite more.</p>
              <form action={setUpTeam}>
                <button className="button">Set up the admin team</button>
              </form>
            </section>
          ) : (
            <p className="notice">The admin team has not been set up yet.</p>
          )
        ) : (
          <>
            {canManage ? (
              isFull ? (
                <InviteAdminForm mode="full" institutions={institutions} />
              ) : (
                <InviteAdminForm mode="institution" institutionName={access.institutionName} />
              )
            ) : (
              <p className="notice">
                This account is an admin but not in the admin team, so it can&apos;t invite. Ask a team admin to invite this
                email.
              </p>
            )}

            <h2>Team</h2>
            {members.length === 0 ? (
              <p>No admins yet.</p>
            ) : (
              <div className="table-scroll">
                <table className="history">
                  <thead>
                    <tr>
                      <th scope="col">Name</th>
                      <th scope="col">Email</th>
                      <th scope="col">Access</th>
                      <th scope="col">Since</th>
                      {canManage && <th scope="col">Remove</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((member) => (
                      <tr key={member.memberId}>
                        <th scope="row">{member.name}</th>
                        <td>{member.email}</td>
                        <td>{scopeLabel(member)}</td>
                        <td>{adminDate.format(member.joined)}</td>
                        {canManage && (
                          <td>
                            {member.role !== "owner" && member.userId !== session.user.id && inScope(member) && (
                              <form action={removeAdmin}>
                                <input type="hidden" name="memberId" value={member.memberId} />
                                <button className="text-button">Remove</button>
                              </form>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <h2>Waiting to accept</h2>
            {invites.length === 0 ? (
              <p>No open invitations.</p>
            ) : (
              <div className="table-scroll">
                <table className="history">
                  <thead>
                    <tr>
                      <th scope="col">Email</th>
                      <th scope="col">Access</th>
                      <th scope="col">Invited by</th>
                      <th scope="col">Expires</th>
                      {canManage && <th scope="col">Invitation</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {invites.map((invite) => (
                      <tr key={invite.id}>
                        <th scope="row">{invite.email}</th>
                        <td>{scopeLabel(invite)}</td>
                        <td>{invite.inviter ?? "–"}</td>
                        <td>{adminDate.format(invite.expires)}</td>
                        {canManage && (
                          <td>
                            <form action={cancelInvite}>
                              <input type="hidden" name="invitationId" value={invite.id} />
                              <button className="text-button">Cancel</button>
                            </form>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
