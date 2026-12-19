"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AiProgress } from "@/components/ai-progress";
import { TASK_POINTS } from "@/lib/rubric";

const PARTS = ["The place and the failure", "What exists today", "The people involved", "What the stakeholders want", "Constraints"];

export function NewScenario() {
  const router = useRouter();
  const [isWriting, setIsWriting] = useState(false);
  const [isRefreshing, startRefresh] = useTransition();
  const [error, setError] = useState("");

  async function createScenario() {
    setIsWriting(true);
    setError("");
    try {
      const response = await fetch("/api/scenarios", { method: "POST" });
      const body = await response.json();
      if (response.ok) startRefresh(() => router.refresh());
      else setError(body.message);
    } catch (cause) {
      console.error("Scenario request failed", cause);
      setError("The connection dropped. Reload the page to see if the scenario arrived, or try again.");
    }
    setIsWriting(false);
  }

  if (isWriting || isRefreshing) {
    return (
      <AiProgress
        title="The AI is writing a new scenario"
        duration="This usually takes about a minute. The clock does not start until you open the test."
        rows={PARTS}
        hintLabel="Remember for your prompt"
        hints={TASK_POINTS}
      />
    );
  }

  return (
    <section className="new-scenario">
      <div>
        <h3>Create a random scenario</h3>
        <p>The AI writes a new one on a surprise topic, with the same kinds of conflicts and unknowns as HEC&apos;s sample. Everyone can practise on it, and your name is not shown.</p>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </div>
      <button type="button" className="button secondary" onClick={createScenario}>
        Create random scenario
      </button>
    </section>
  );
}
