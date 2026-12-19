"use client";

import { useActionState } from "react";
import { startTest } from "@/app/actions";

export function StartTest({ scenarioId, title }: { scenarioId: string; title: string }) {
  const [state, action, isPending] = useActionState(startTest, null);
  return (
    <form action={action}>
      <input type="hidden" name="scenario" value={scenarioId} />
      <button className="button" disabled={isPending} aria-label={`Start 30-minute test: ${title}`}>
        {isPending ? "Opening the test" : "Start 30-minute test"}
      </button>
      {state && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
