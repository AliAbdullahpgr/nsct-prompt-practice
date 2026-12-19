import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { findAccount } from "@/lib/admin";
import { adminDate } from "@/lib/admin-format";
import { listAttempts } from "@/lib/attempts";
import { SCENARIOS } from "@/lib/scenarios";
import { formatMarks } from "@/lib/scoring";
import { canSeeInstitution } from "@/lib/admin-team";
import { requireAdmin } from "@/lib/students";

export const metadata = { title: "Student | Admin | NSCT Part B practice" };

export default async function StudentPage({ params }: PageProps<"/admin/students/[id]">) {
  const session = await requireAdmin();
  const { id } = await params;
  const account = await findAccount(id);
  if (!account || !canSeeInstitution(session.access, account.institutionId)) notFound();
  const attempts = await listAttempts(id);

  return (
    <>
      <SiteHeader name={session.student.name} isAdmin />
      <main className="practice admin">
        <p className="origin">
          <Link href={account.institutionId ? `/admin/institutions/${account.institutionId}` : "/admin/institutions/none"}>
            {account.institutionName ?? "No institution yet"}
          </Link>
        </p>
        <h1>{account.name}</h1>
        <p className="lead">
          {account.institutionName ?? "No institution yet"}. {account.email}
        </p>
        <h2>Tests</h2>
        {attempts.length === 0 ? (
          <p>No tests yet.</p>
        ) : (
          <div className="table-scroll">
            <table className="history">
              <thead>
                <tr>
                  <th scope="col">Started</th>
                  <th scope="col">Scenario</th>
                  <th scope="col">Outcome</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((attempt) => {
                  const title =
                    attempt.generated_title ?? SCENARIOS.find((scenario) => scenario.id === attempt.scenario_id)?.title;
                  return (
                    <tr key={attempt.id}>
                      <td>{adminDate.format(attempt.started_at)}</td>
                      <td>{title?.split(":")[0]}</td>
                      <td>
                        {attempt.total !== null ? (
                          <Link href={`/report/${attempt.id}`}>{`${formatMarks(attempt.total)} / 100, ${attempt.band}`}</Link>
                        ) : attempt.is_saved ? (
                          <Link href={`/report/${attempt.id}`}>{attempt.status === "marking" ? "Being marked" : "Saved, not marked"}</Link>
                        ) : (
                          "Not submitted"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
