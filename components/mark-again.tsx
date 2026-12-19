"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MarkingProgress } from "@/components/marking-progress";
import { requestMarking } from "@/lib/request-marking";

export function MarkAgain({ attemptId }: { attemptId: string }) {
  const router = useRouter();
  const [isMarking, setIsMarking] = useState(false);
  const [message, setMessage] = useState("");

  async function mark() {
    setIsMarking(true);
    setMessage("");
    const outcome = await requestMarking(attemptId);
    setMessage(outcome.message);
    setIsMarking(false);
    router.refresh();
  }

  if (isMarking) return <MarkingProgress />;

  return (
    <div>
      <button type="button" className="button" onClick={mark}>
        Mark this prompt
      </button>
      {message && (
        <p className="error" role="alert">
          {message}
        </p>
      )}
    </div>
  );
}
