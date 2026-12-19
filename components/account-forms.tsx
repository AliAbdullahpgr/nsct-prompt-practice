"use client";

import { useActionState, useState } from "react";
import { createAccount, signInWithEmail } from "@/app/actions";
import { ConfirmEmail } from "@/components/confirm-email";
import { authClient } from "@/lib/auth/client";

export function AccountForms({ initialError, next = "/practice" }: { initialError: string; next?: string }) {
  const [isNew, setIsNew] = useState(false);
  const [googleError, setGoogleError] = useState(initialError);
  const [hasLeftConfirm, setHasLeftConfirm] = useState(false);
  const [signInState, signInAction, isSigningIn] = useActionState(signInWithEmail, null);
  const [createState, createAction, isCreating] = useActionState(createAccount, null);
  const state = isNew ? createState : signInState;
  const error = googleError || state?.error;

  async function continueWithGoogle() {
    setGoogleError("");
    try {
      await authClient.signIn.social({ provider: "google", callbackURL: next });
    } catch (cause) {
      console.error("Google sign-in failed", cause);
      setGoogleError("Google sign-in did not start. Try again, or use your email.");
    }
  }

  if (state?.unconfirmedEmail && !hasLeftConfirm) {
    return <ConfirmEmail email={state.unconfirmedEmail} next={next} onLeave={() => setHasLeftConfirm(true)} />;
  }

  return (
    <section className="account" aria-labelledby="account-heading">
      <h2 id="account-heading">{isNew ? "Create your account" : "Sign in to your account"}</h2>
      <div className="account-switch">
        <button type="button" aria-pressed={!isNew} onClick={() => setIsNew(false)}>
          Sign in
        </button>
        <button type="button" aria-pressed={isNew} onClick={() => setIsNew(true)}>
          Sign up
        </button>
      </div>
      <button type="button" className="button secondary" onClick={continueWithGoogle}>
        Continue with Google
      </button>
      <form
        action={isNew ? createAction : signInAction}
        onSubmit={() => {
          setHasLeftConfirm(false);
          setGoogleError("");
        }}
        key={isNew ? "create" : "sign-in"}
      >
        <input type="hidden" name="next" value={next} />
        {isNew && (
          <label>
            Name
            <input name="name" autoComplete="name" required />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
          {isNew && <small>We send a code here to confirm it</small>}
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={isNew ? "new-password" : "current-password"}
            minLength={8}
            required
          />
          {isNew && <small>At least 8 characters</small>}
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="button" disabled={isSigningIn || isCreating}>
          {isNew ? (isCreating ? "Creating account" : "Create account") : isSigningIn ? "Signing in" : "Sign in"}
        </button>
      </form>
    </section>
  );
}
