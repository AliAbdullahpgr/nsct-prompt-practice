"use client";

import { useActionState } from "react";
import { inviteAdmin } from "@/app/admin/access/actions";

export function InviteAdminForm() {
  const [state, action, isSending] = useActionState(inviteAdmin, null);
  return (
    <form action={action} className="account invite-form">
      <label>
        Email of the new admin
        <input name="email" type="email" autoComplete="off" required />
        <small>They get an email with a link. They sign in with this same email and accept, then they are an admin.</small>
      </label>
      {state?.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      {state?.notice && <p role="status">{state.notice}</p>}
      <button className="button" disabled={isSending}>
        {isSending ? "Sending" : "Send invitation"}
      </button>
    </form>
  );
}
