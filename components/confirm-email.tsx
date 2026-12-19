"use client";

import { useActionState } from "react";
import { confirmEmail, resendCode } from "@/app/actions";

export function ConfirmEmail({ email, next, onLeave }: { email: string; next: string; onLeave: () => void }) {
  const [confirmState, confirmAction, isConfirming] = useActionState(confirmEmail, null);
  const [resendState, resendAction, isSending] = useActionState(resendCode, null);

  return (
    <section className="account" aria-labelledby="confirm-heading">
      <h2 id="confirm-heading">Confirm your email</h2>
      <p>
        We sent a code to <strong>{email}</strong>. It works for 5 minutes. If you can&apos;t see it, check your spam folder.
      </p>
      <form action={confirmAction}>
        <input type="hidden" name="email" value={email} />
        <input type="hidden" name="next" value={next} />
        <label>
          Code from the email
          <input name="code" inputMode="numeric" autoComplete="one-time-code" required autoFocus />
        </label>
        {confirmState?.error && (
          <p className="error" role="alert">
            {confirmState.error}
          </p>
        )}
        <button className="button" disabled={isConfirming}>
          {isConfirming ? "Checking the code" : "Confirm email"}
        </button>
      </form>
      <form action={resendAction} className="inline-actions">
        <input type="hidden" name="email" value={email} />
        <button className="text-button" disabled={isSending}>
          {isSending ? "Sending" : "Send a new code"}
        </button>
        <button type="button" className="text-button" onClick={onLeave}>
          Use another email
        </button>
      </form>
      {resendState && <p role="status">{resendState.error ?? resendState.notice}</p>}
    </section>
  );
}
