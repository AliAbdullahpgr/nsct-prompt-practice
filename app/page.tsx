import { redirect } from "next/navigation";
import { AccountForms } from "@/components/account-forms";
import { LevelBubbles } from "@/components/level-bubbles";
import { MadeBy } from "@/components/made-by";
import { auth } from "@/lib/auth/server";
import { safeNext } from "@/lib/next-path";
import { MIN_PROMPT_WORDS, TEST_MINUTES } from "@/lib/limits";
import { RUBRIC } from "@/lib/rubric";

/** Neon Auth returns here with ?error=... when a Google sign-in fails after the Google page. */
function googleFailure(code: string) {
  if (code === "account_not_linked") {
    return "This email already has a password account that isn't confirmed. Sign in below with your password, enter the code we email you, then Google will work too.";
  }
  return "Google sign-in did not finish. Try again, or use your email.";
}

const STEPS = [
  { title: "Read a scenario", text: "A messy real-world system with conflicts and unknowns, like HEC's sample." },
  {
    title: `Write one prompt in ${TEST_MINUTES} minutes`,
    text: `At least ${MIN_PROMPT_WORDS} words for an AI assistant, with no notes or AI, as in the real test.`,
  },
  { title: "Get your report", text: "A mark out of 100 on HEC's rubric, with your own words quoted as evidence." },
];

export default async function SignInPage({ searchParams }: PageProps<"/">) {
  const { data: session } = await auth.getSession();
  const { error, next: nextParam } = await searchParams;
  const next = safeNext(nextParam);
  if (session?.user) redirect(next);
  const heaviest = Math.max(...RUBRIC.map(({ weight }) => weight));

  return (
    <>
      <header className="site-header">
        <p className="brand">NSCT Part B practice</p>
        <MadeBy />
      </header>
      <main className="welcome">
        <section>
          <h1>Practise the NSCT prompt-writing task</h1>
          <p className="lead">
            Read one messy scenario, write one prompt in {TEST_MINUTES} minutes, and get a mark out of 100 with your own words
            quoted as evidence.
          </p>
          <a className="button jump" href="#account-heading">
            Sign in or create an account
          </a>
          <ol className="steps">
            {STEPS.map(({ title, text }, index) => (
              <li key={title}>
                <span className="bubble filled" aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  <h2>{title}</h2>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <table className="weights">
            <caption>What the 100 marks are for</caption>
            <tbody>
              {RUBRIC.map(({ id, name, weight }) => (
                <tr key={id}>
                  <th scope="row">{name}</th>
                  <td className="weight-bar" aria-hidden="true">
                    <span style={{ width: `${(weight / heaviest) * 100}%` }} />
                  </td>
                  <td>{weight}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="sheet-key">
            <LevelBubbles runLevels={[3]} />
            <p>Each part gets a level from 0 to 4, following the rubric HEC published for January 2027.</p>
          </div>
        </section>
        <div className="account-column">
          <AccountForms initialError={typeof error === "string" ? googleFailure(error) : ""} next={next} />
          <p className="fine-print">
            Unofficial practice made by a student. Not connected to HEC. Your prompt is sent to an AI provider for marking,
            so leave out personal details.
          </p>
        </div>
      </main>
    </>
  );
}
