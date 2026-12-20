import Link from "next/link";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile-form";
import { SiteHeader } from "@/components/site-header";
import { findPendingInvite } from "@/lib/admin-team";
import { auth } from "@/lib/auth/server";
import { findStudent, isAdmin, listInstitutions } from "@/lib/students";

export const metadata = { title: "Your details | NSCT Part B practice" };

export default async function ProfilePage() {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/");
  const [student, institutions, admin, invite] = await Promise.all([
    findStudent(session.user.id),
    listInstitutions(),
    isAdmin(session.user.id),
    findPendingInvite(session.user.email),
  ]);

  return (
    <>
      <SiteHeader name={student?.name ?? session.user.name} isAdmin={admin} />
      <main className="practice profile">
        {invite && (
          <p className="notice">
            You have been invited to be an admin. Admins don&apos;t need to fill this in.{" "}
            <Link href={`/auth/accept-invitation?invitationId=${invite}`}>See the invitation</Link>
          </p>
        )}
        <h1>{student ? "Your details" : admin ? "Practise as a student" : "Before you start"}</h1>
        <p className="lead">
          {student
            ? "Change your name or institution here."
            : admin
              ? "You only need this if you want to take practice tests yourself. Your admin pages work without it."
              : "Tell us your name and where you study. It takes a few seconds, and you only do it once."}
        </p>
        <ProfileForm
          name={student?.name ?? session.user.name ?? ""}
          institutions={institutions}
          institution={student ? { id: student.institutionId, name: student.institutionName } : { id: null, name: "" }}
        />
      </main>
    </>
  );
}
