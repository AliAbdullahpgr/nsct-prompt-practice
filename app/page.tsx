import { redirect } from "next/navigation";
import { AccountForms } from "@/components/account-forms";
import { LevelBubbles } from "@/components/level-bubbles";
import { auth } from "@/lib/auth/server";
import { RUBRIC } from "@/lib/rubric";

/** Neon Auth returns here with ?error=... when a Google sign-in fails after the Google page. */
function googleFailure(code: string) {
  if (code === "account_not_linked") {
    return "This email already has a password account that isn't confirmed. Sign in below with your password, enter the code we email you, then Google will work too.";
  }
  return "Google sign-in did not finish. Try again, or use your email.";
}

export default async function SignInPage({ searchParams }: PageProps<"/">) {
  const { data: session } = await auth.getSession();
  if (session?.user) redirect("/practice");
  const { error } = await searchParams;

  return (
    <main className="welcome">
      <section>
        <h1>Practise the NSCT prompt-writing task</h1>
        <p className="lead">
          Read one messy scenario, write one prompt in 30 minutes, and get a mark out of 100 with your own words quoted as
          evidence.
        </p>
        <table className="weights">
          <caption>What the 100 marks are for</caption>
          <tbody>
            {RUBRIC.map(({ id, name, weight }) => (
              <tr key={id}>
                <th scope="row">{name}</th>
                <td>{weight}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="sheet-key">
          <LevelBubbles runLevels={[3, 3]} />
          <p>Each part gets a level from 0 to 4, following the rubric HEC published for January 2027.</p>
        </div>
      </section>
      <AccountForms initialError={typeof error === "string" ? googleFailure(error) : ""} />
      <p className="fine-print">
        Unofficial practice made by a student. Not connected to HEC. Your prompt is sent to an AI provider for marking, so
        leave out personal details.
      </p>
    </main>
  );
}
