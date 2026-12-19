import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { institutionSummaries, platformTotals } from "@/lib/admin";
import { mark } from "@/lib/admin-format";
import { requireAdmin } from "@/lib/students";

export const metadata = { title: "Admin | NSCT Part B practice" };

export default async function AdminPage() {
  const session = await requireAdmin();
  if (session.access.kind === "institution") redirect(`/admin/institutions/${session.access.institutionId}`);
  const [totals, institutions] = await Promise.all([platformTotals(), institutionSummaries()]);

  return (
    <>
      <SiteHeader name={session.student.name} isAdmin />
      <main className="practice admin">
        <h1>Admin</h1>
        <p className="lead">
          Every institution, its students and their results. <Link href="/admin/access">Manage admins</Link>
        </p>
        <ul className="notice totals">
          <li>
            <strong>{totals.accounts}</strong> accounts, <strong>{totals.students}</strong> with their details saved
          </li>
          <li>
            <strong>{totals.institutions}</strong> institutions with students
          </li>
          <li>
            <strong>{totals.marked}</strong> marked tests, average <strong>{mark(totals.average)}</strong> / 100
          </li>
        </ul>
        <h2>Institutions</h2>
        <div className="table-scroll">
          <table className="history">
            <thead>
              <tr>
                <th scope="col">Institution</th>
                <th scope="col">Students</th>
                <th scope="col">Marked tests</th>
                <th scope="col">Average</th>
                <th scope="col">Best</th>
              </tr>
            </thead>
            <tbody>
              {institutions.map((row) => (
                <tr key={row.id ?? "none"}>
                  <th scope="row">
                    <Link href={`/admin/institutions/${row.id ?? "none"}`}>{row.name}</Link>
                    {!row.isListed && <small className="tag">Typed by a student</small>}
                  </th>
                  <td>{row.students}</td>
                  <td>{row.marked}</td>
                  <td>{mark(row.average)}</td>
                  <td>{mark(row.best)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
