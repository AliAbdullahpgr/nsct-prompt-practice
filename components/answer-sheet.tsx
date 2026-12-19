"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MarkingProgress } from "@/components/marking-progress";
import { countWords, MAX_PROMPT_CHARACTERS, MIN_PROMPT_WORDS } from "@/lib/limits";
import { requestMarking } from "@/lib/request-marking";

type Props = { attemptId: string; remainingMs: number; children: ReactNode };

function clock(milliseconds: number) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function AnswerSheet({ attemptId, remainingMs, children }: Props) {
  const router = useRouter();
  const draftKey = `draft:${attemptId}`;
  const [text, setText] = useState("");
  const [remaining, setRemaining] = useState(remainingMs);
  const [isMarking, setIsMarking] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState("");
  const [pane, setPane] = useState<"scenario" | "answer">("scenario");
  const latestText = useRef("");
  const hasSubmitted = useRef(false);
  const words = countWords(text);
  const isTimeUp = remaining <= 0;

  async function submit() {
    if (hasSubmitted.current) return;
    setIsConfirming(false);
    if (countWords(latestText.current) < MIN_PROMPT_WORDS) {
      setError(`Write at least ${MIN_PROMPT_WORDS} words before you submit.`);
      return;
    }
    hasSubmitted.current = true;
    setPane("answer");
    setIsMarking(true);
    setError("");
    const outcome = await requestMarking(attemptId, latestText.current);
    if (outcome.isSaved) {
      localStorage.removeItem(draftKey);
      router.replace(`/report/${attemptId}`);
      return;
    }
    hasSubmitted.current = false;
    setIsMarking(false);
    setError(outcome.message);
  }

  const submitLatest = useRef(submit);
  useEffect(() => {
    submitLatest.current = submit;
  });

  useEffect(() => {
    const draft = localStorage.getItem(draftKey) ?? "";
    latestText.current = draft;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the draft only exists in the browser
    setText(draft);

    const deadline = Date.now() + remainingMs;
    const timer = setInterval(() => {
      const left = deadline - Date.now();
      setRemaining(left);
      if (left > 0) return;
      clearInterval(timer);
      if (countWords(latestText.current) >= MIN_PROMPT_WORDS) void submitLatest.current();
    }, 500);
    return () => clearInterval(timer);
  }, [draftKey, remainingMs]);

  function write(value: string) {
    latestText.current = value;
    setText(value);
    localStorage.setItem(draftKey, value);
  }

  return (
    <div className="exam" data-pane={pane}>
      <header className="exam-bar">
        {isMarking ? (
          <p>Submitted</p>
        ) : (
          <p className={remaining < 5 * 60_000 ? "clock low" : "clock"} role="timer" aria-label="Time left">
            {clock(remaining)}
          </p>
        )}
        <div className="pane-switch" hidden={isMarking}>
          <button type="button" aria-pressed={pane === "scenario"} onClick={() => setPane("scenario")}>
            Scenario
          </button>
          <button type="button" aria-pressed={pane === "answer"} onClick={() => setPane("answer")}>
            Your prompt
          </button>
        </div>
        {isMarking ? null : isConfirming ? (
          <div className="confirm">
            <span>You can&apos;t edit it after this.</span>
            <button type="button" className="text-button" onClick={() => setIsConfirming(false)}>
              Keep writing
            </button>
            <button type="button" className="button" onClick={submit}>
              Submit for marking
            </button>
          </div>
        ) : (
          <button type="button" className="button" onClick={() => (isTimeUp ? submit() : setIsConfirming(true))}>
            Finish
          </button>
        )}
      </header>
      {isMarking ? (
        <main className="exam-progress">
          <MarkingProgress />
        </main>
      ) : (
        <main className="exam-body">
          <article className="scenario">{children}</article>
          <div className="answer">
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            {isTimeUp && words < MIN_PROMPT_WORDS && (
              <p className="notice" role="status">
                Time is up and there is nothing to mark. <Link href="/practice">Choose a scenario</Link> to start again.
              </p>
            )}
            <label htmlFor="prompt">Your prompt</label>
            <textarea
              id="prompt"
              value={text}
              onChange={(event) => write(event.target.value)}
              readOnly={isTimeUp}
              maxLength={MAX_PROMPT_CHARACTERS}
              spellCheck={false}
              placeholder="I am a ... graduate."
            />
            <p className="word-count">{words} words. Write at least {MIN_PROMPT_WORDS}, ideally up to 600. Your draft is kept in this browser.</p>
          </div>
        </main>
      )}
    </div>
  );
}
