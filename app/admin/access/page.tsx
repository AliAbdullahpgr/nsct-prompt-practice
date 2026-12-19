import Link from "next/link";
import { notFound } from "next/navigation";
import { InviteAdminForm } from "@/components/invite-admin-form";
import { SiteHeader } from "@/components/site-header";
import { findAdminTeam, listTeam, teamRole } from "@/lib/admin-team";
import { adminDate } from "@/lib/admin-format";
import { requireStudent } from "@/lib/students";
import { cancelInvite, removeAdmin, setUpTeam } from "./actions";

export const metadata = { title: "Admins | Admin | NSCT Part B practice" };

const ROLE_LABEL: Record<string, string> = { owner: "Owner", admin: "Admin", member: "Admin" };

export default async function AccessPage() {
  const session = await requireStudent();
  if (!session.isAdmin) notFound();
  const teamId = await findAdminTeam();
  const [role, team] = teamId
    ? await Promise.all([teamRole(teamId, session.user.id), listTeam(teamId)])
    : [undefined, undefined];
  const canManage = role === "owner" || role === "admin";

  return (
    <>
      <SiteHeader name={session.student.name} isAdmin />
      <main className="practice admin">
        <p className="origin">
          <Link href="/admin">Admin</Link>
        </p>
        <h1>Admins</h1>
        <p className="lead">
          Admins see every institution, student and result. Any admin can invite another by email.
        </p>

        {!team ? (
          <section className="notice team-setup">
            <h2>Set up the admin team</h2>
            <p>You become its owner. After that you can invite other admins by email, and they can invite more.</p>
            <form action={setUpTeam}>
              <button className="button">Set up the admin team</button>
            </form>
          </section>
        ) : (
          <>
            {canManage ? (
              <InviteAdminForm />
            ) : (
              <p className="notice">
                This account is an admin but not in the admin team, so it can&apos;t invite. Ask a team admin to invite this
                email.
              </p>
            )}

            <h2>Team</h2>
            <div className="table-scroll">
              <table className="history">
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Email</th>
                    <th scope="col">Role</th>
                    <th scope="col">Since</th>
                    {canManage && <th scope="col">Access</th>}
                  </tr>
                </thead>
                <tbody>
                  {team.members.map((member) => (
                    <tr key={member.memberId}>
                      <th scope="row">{member.name}</th>
                      <td>{member.email}</td>
                      <td>{ROLE_LABEL[member.role] ?? member.role}</td>
                      <td>{adminDate.format(member.joined)}</td>
                      {canManage && (
                        <td>
                          {member.role !== "owner" && member.userId !== session.user.id && (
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

            <h2>Waiting to accept</h2>
            {team.invites.length === 0 ? (
              <p>No open invitations.</p>
            ) : (
              <div className="table-scroll">
                <table className="history">
                  <thead>
                    <tr>
                      <th scope="col">Email</th>
                      <th scope="col">Invited by</th>
                      <th scope="col">Expires</th>
                      {canManage && <th scope="col">Invitation</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {team.invites.map((invite) => (
                      <tr key={invite.id}>
                        <th scope="row">{invite.email}</th>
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
