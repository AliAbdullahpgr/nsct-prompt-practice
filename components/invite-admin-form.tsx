"use client";

import { useActionState, useState } from "react";
import { inviteAdmin } from "@/app/admin/access/actions";

type Props =
  | { mode: "full"; institutions: { id: number; name: string }[] }
  | { mode: "institution"; institutionName: string };

export function InviteAdminForm(props: Props) {
  const [state, action, isSending] = useActionState(inviteAdmin, null);
  const [scope, setScope] = useState<"full" | "institution">("institution");

  return (
    <form action={action} className="account invite-form">
      <label>
        Email of the new admin
        <input name="email" type="email" autoComplete="off" required />
        <small>They get an email with a link. They sign in with this same email and accept.</small>
      </label>
      {props.mode === "full" ? (
        <>
          <fieldset className="scope-choice">
            <legend>Access</legend>
            <label>
              <input type="radio" name="scope" value="institution" checked={scope === "institution"} onChange={() => setScope("institution")} />
              Institution admin: sees one institution&apos;s students and results, and invites admins for it only
            </label>
            <label>
              <input type="radio" name="scope" value="full" checked={scope === "full"} onChange={() => setScope("full")} />
              Full admin: sees everything and invites any kind of admin
            </label>
          </fieldset>
          {scope === "institution" && (
            <label>
              Institution
              <select name="institutionId" required defaultValue="">
                <option value="" disabled>
                  Choose an institution
                </option>
                {props.institutions.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </>
      ) : (
        <p>
          They will be an institution admin for <strong>{props.institutionName}</strong>.
        </p>
      )}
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
