import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { findInstitution, studentSummaries } from "@/lib/admin";
import { adminDate, mark } from "@/lib/admin-format";
import { canSeeInstitution } from "@/lib/admin-team";
import { requireAdmin } from "@/lib/students";

export const metadata = { title: "Institution | Admin | NSCT Part B practice" };

export default async function InstitutionPage({ params }: PageProps<"/admin/institutions/[id]">) {
  const session = await requireAdmin();
  const { id } = await params;
  const institutionId = id === "none" ? null : Number(id);
  if (institutionId !== null && !Number.isInteger(institutionId)) notFound();
  if (!canSeeInstitution(session.access, institutionId)) notFound();
  const isFull = session.access.kind === "full";
  const institution = institutionId === null ? undefined : await findInstitution(institutionId);
  if (institutionId !== null && !institution) notFound();
  const students = await studentSummaries(institutionId);

  return (
    <>
      <SiteHeader name={session.student.name} isAdmin />
      <main className="practice admin">
        <p className="origin">
          {isFull ? <Link href="/admin">Admin</Link> : "Institution admin"} · <Link href="/admin/access">Manage admins</Link>
        </p>
        <h1>{institution?.name ?? "No institution yet"}</h1>
        <p className="lead">
          {institution
            ? `${students.length} ${students.length === 1 ? "student" : "students"}${institution.isListed ? "" : ". Typed in by a student, not from the list."}`
            : "Accounts made before institutions were asked for, or that have not saved their details yet."}
        </p>
        {students.length === 0 ? (
          <p>No students yet.</p>
        ) : (
          <div className="table-scroll">
            <table className="history">
              <thead>
                <tr>
                  <th scope="col">Student</th>
                  <th scope="col">Email</th>
                  <th scope="col">Tests</th>
                  <th scope="col">Marked</th>
                  <th scope="col">Average</th>
                  <th scope="col">Best</th>
                  <th scope="col">Last test</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.userId}>
                    <th scope="row">
                      <Link href={`/admin/students/${student.userId}`}>{student.name}</Link>
                    </th>
                    <td>{student.email}</td>
                    <td>{student.tests}</td>
                    <td>{student.marked}</td>
                    <td>{mark(student.average)}</td>
                    <td>{mark(student.best)}</td>
                    <td>{student.lastActive ? adminDate.format(student.lastActive) : "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
