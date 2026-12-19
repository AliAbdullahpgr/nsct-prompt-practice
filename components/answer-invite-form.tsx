"use client";

import { useActionState } from "react";
import { answerInvite } from "@/app/admin/access/actions";

export function AnswerInviteForm({ invitationId }: { invitationId: string }) {
  const [state, action, isAnswering] = useActionState(answerInvite, null);
  return (
    <form action={action} className="invite-answer">
      <input type="hidden" name="invitationId" value={invitationId} />
      {state?.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      <div className="inline-actions">
        <button className="button" name="answer" value="accept" disabled={isAnswering}>
          {isAnswering ? "Saving" : "Accept and become an admin"}
        </button>
        <button className="button secondary" name="answer" value="decline" disabled={isAnswering}>
          Decline
        </button>
      </div>
    </form>
  );
}
