import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile-form";
import { SiteHeader } from "@/components/site-header";
import { auth } from "@/lib/auth/server";
import { findStudent, isAdmin, listInstitutions } from "@/lib/students";

export const metadata = { title: "Your details | NSCT Part B practice" };

export default async function ProfilePage() {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/");
  const [student, institutions, admin] = await Promise.all([
    findStudent(session.user.id),
    listInstitutions(),
    isAdmin(session.user.id),
  ]);

  return (
    <>
      <SiteHeader name={student?.name ?? session.user.name} isAdmin={admin} />
      <main className="practice profile">
        <h1>{student ? "Your details" : "Before you start"}</h1>
        <p className="lead">
          {student
            ? "Change your name or institution here."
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
