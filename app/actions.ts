"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { safeNext } from "@/lib/next-path";
import { hasUsedAllPrompts, openAttempt } from "@/lib/attempts";
import { MARKED_PROMPTS_PER_ACCOUNT } from "@/lib/limits";
import { findScenario } from "@/lib/scenarios/stored";
import { MAX_INSTITUTION_CHARACTERS, MAX_NAME_CHARACTERS, resolveInstitution, saveStudent, tidy } from "@/lib/students";

export type FormState = { error: string } | null;
/** unconfirmedEmail is set when the next step is to type the emailed code. */
export type AccountState = { error?: string; notice?: string; unconfirmedEmail?: string } | null;

export async function signInWithEmail(_previous: AccountState, form: FormData): Promise<AccountState> {
  const email = String(form.get("email"));
  const { error } = await auth.signIn.email({ email, password: String(form.get("password")) });
  if (error?.code === "email_not_confirmed") return { unconfirmedEmail: email };
  if (error) return { error: error.message || "Sign-in failed. Check your email and password." };
  redirect(safeNext(form.get("next")));
}

export async function createAccount(_previous: AccountState, form: FormData): Promise<AccountState> {
  const email = String(form.get("email"));
  const { data, error } = await auth.signUp.email({
    name: String(form.get("name")),
    email,
    password: String(form.get("password")),
  });
  if (error) return { error: error.message || "The account could not be created. Check the details and try again." };
  if (!data.user.emailVerified) return { unconfirmedEmail: email };
  redirect(safeNext(form.get("next")));
}

export async function confirmEmail(_previous: AccountState, form: FormData): Promise<AccountState> {
  const { data, error } = await auth.emailOtp.verifyEmail({
    email: String(form.get("email")),
    otp: String(form.get("code")).trim(),
  });
  if (error) return { error: "That code is wrong or has expired. Check it, or send a new one." };
  redirect(data.token ? safeNext(form.get("next")) : "/");
}

export async function resendCode(_previous: AccountState, form: FormData): Promise<AccountState> {
  const { error } = await auth.emailOtp.sendVerificationOtp({
    email: String(form.get("email")),
    type: "email-verification",
  });
  if (error) return { error: error.message || "The email could not be sent. Wait a minute and try again." };
  return { notice: "A new code is on its way." };
}

export async function signOut() {
  await auth.signOut();
  redirect("/");
}

export async function startTest(_previous: FormState, form: FormData): Promise<FormState> {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/");
  const scenario = await findScenario(String(form.get("scenario")));
  if (!scenario) return { error: "That scenario does not exist." };
  if (await hasUsedAllPrompts(session.user.id)) {
    return { error: `You have used all ${MARKED_PROMPTS_PER_ACCOUNT} tests on this account. Your reports stay available below.` };
  }
  redirect(`/test/${await openAttempt(session.user.id, scenario.id)}`);
}

export async function saveProfile(_previous: FormState, form: FormData): Promise<FormState> {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/");
  const name = tidy(String(form.get("name") ?? ""));
  const typed = tidy(String(form.get("institution") ?? ""));
  const pickedId = Number(form.get("institutionId"));
  if (!name) return { error: "Enter your name." };
  if (name.length > MAX_NAME_CHARACTERS) return { error: `Keep your name under ${MAX_NAME_CHARACTERS} characters.` };
  if (!typed) return { error: "Choose your institution, or type its name." };
  if (typed.length > MAX_INSTITUTION_CHARACTERS) {
    return { error: `Keep the institution name under ${MAX_INSTITUTION_CHARACTERS} characters.` };
  }
  const institutionId = await resolveInstitution({ id: Number.isInteger(pickedId) && pickedId > 0 ? pickedId : null, name: typed }, session.user.id);
  if (!institutionId) return { error: "Choose your institution, or type its name." };
  await saveStudent(session.user.id, name, institutionId);
  redirect("/practice");
}
