import Link from "next/link";
import { signOut } from "@/app/actions";
import { AnswerInviteForm } from "@/components/answer-invite-form";
import { MadeBy } from "@/components/made-by";
import { findAdminTeam } from "@/lib/admin-team";
import { auth } from "@/lib/auth/server";

export const metadata = { title: "Admin invitation | NSCT Part B practice" };

/** Neon Auth's invitation email links here with ?invitationId=... */
export default async function AcceptInvitationPage({ searchParams }: PageProps<"/auth/accept-invitation">) {
  const { invitationId } = await searchParams;
  const id = typeof invitationId === "string" ? invitationId : "";
  const here = `/auth/accept-invitation?invitationId=${encodeURIComponent(id)}`;
  const { data: session } = await auth.getSession();
  const [{ data: invitation }, teamId] = await Promise.all([
    session?.user && id ? auth.organization.getInvitation({ query: { id } }) : Promise.resolve({ data: null }),
    findAdminTeam(),
  ]);
  const isValid = invitation && invitation.status === "pending" && String(invitation.organizationId) === teamId;

  return (
    <>
      <header className="site-header">
        <Link href="/practice" className="brand">
          NSCT Part B practice
        </Link>
        <MadeBy />
      </header>
      <main className="practice invite-page">
        <h1>Admin invitation</h1>
        {!session?.user ? (
          <>
            <p className="lead">
              Sign in with the email address the invitation was sent to. If you don&apos;t have an account yet, sign up with
              that email. You will come back here to accept.
            </p>
            <p>
              <Link className="button" href={`/?next=${encodeURIComponent(here)}`}>
                Sign in to accept
              </Link>
            </p>
          </>
        ) : isValid ? (
          <>
            <p className="lead">
              {invitation.inviterEmail ? `${invitation.inviterEmail} invited you` : "You have been invited"} to be an admin of
              NSCT Part B practice. Admins see every institution, student and result, and can invite more admins.
            </p>
            <AnswerInviteForm invitationId={id} />
          </>
        ) : (
          <>
            <p className="lead">
              This invitation has expired, was already used, or was sent to a different email. You are signed in as{" "}
              <strong>{session.user.email}</strong>.
            </p>
            <form action={signOut} className="inline-actions">
              <button className="button secondary">Sign out and use another email</button>
              <Link href="/practice">Go to scenarios</Link>
            </form>
          </>
        )}
      </main>
    </>
  );
}
