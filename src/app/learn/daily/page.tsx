"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, InoculationLesson } from "@/lib/api";

const STEPS = ["Forewarning", "Example", "Psychology", "Antibody", "Quiz"];

const URGENCY_STYLE: Record<string, { bg: string; fg: string }> = {
  critical: { bg: "var(--danger-soft)", fg: "var(--danger)" },
  high: { bg: "#FFF4E5", fg: "#B45309" },
  medium: { bg: "var(--soft)", fg: "var(--accent)" },
};

export default function DailyInoculationPage() {
  const [lesson, setLesson] = useState<InoculationLesson | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

  useEffect(() => {
    api
      .getDailyLesson()
      .then(setLesson)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load today's lesson."));
  }, []);

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16">
        <p className="text-sm font-semibold text-danger">{error}</p>
        <Link href="/learn" className="mt-4 inline-block text-sm font-semibold text-accent">
          ← Back to Learn
        </Link>
      </div>
    );
  }

  if (!lesson) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading today&apos;s lesson…</div>;
  }

  const urgency = URGENCY_STYLE[lesson.threat_urgency] ?? URGENCY_STYLE.medium;
  const selectedOption = lesson.quiz_options.find((o) => o.id === selectedAnswer) ?? null;

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      {/* Progress indicator */}
      <div className="flex gap-1.5">
        {STEPS.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-accent" : "bg-line"}`}
          />
        ))}
      </div>
      <p className="mt-2 text-xs font-bold uppercase tracking-wide text-muted">
        Step {step + 1} of {STEPS.length} — {STEPS[step]}
      </p>

      {/* Step 0: Forewarning */}
      {step === 0 && (
        <div className="mt-6">
          <span
            className="rounded-full px-4 py-1.5 text-sm font-bold"
            style={{ backgroundColor: urgency.bg, color: urgency.fg }}
          >
            {lesson.threat_category}
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold text-ink">{lesson.threat_title}</h1>
          <p className="mt-1 text-sm font-semibold text-danger">
            {lesson.report_count_this_week.toLocaleString()} reports this week
          </p>
          <div className="mt-6 rounded-2xl border border-line/70 p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Forewarning</p>
            <p className="mt-2 text-sm leading-relaxed text-ink/80">{lesson.forewarning}</p>
          </div>
          <button
            onClick={() => setStep(1)}
            className="mt-8 rounded-full bg-accent px-6 py-3 text-sm font-bold text-bg transition hover:bg-accent/90"
          >
            See a real example →
          </button>
        </div>
      )}

      {/* Step 1: Example */}
      {step === 1 && (
        <div className="mt-6">
          <h2 className="font-display text-xl font-bold text-accent">What it looks like</h2>
          <div className="mt-4 rounded-2xl border border-danger/40 bg-danger-soft p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-danger">Example (for practice)</p>
            <p className="mt-2 text-sm italic leading-relaxed text-ink/80">{lesson.example_message}</p>
          </div>
          <p className="mt-6 text-sm font-semibold text-ink">What makes this feel real</p>
          <ul className="mt-3 space-y-2">
            {lesson.example_red_flags.map((flag) => (
              <li key={flag} className="flex gap-2 text-sm text-ink/75">
                <span className="text-accent">→</span>
                <span>{flag}</span>
              </li>
            ))}
          </ul>
          <button
            onClick={() => setStep(2)}
            className="mt-8 rounded-full bg-accent px-6 py-3 text-sm font-bold text-bg transition hover:bg-accent/90"
          >
            Understand the psychology →
          </button>
        </div>
      )}

      {/* Step 2: Psychology */}
      {step === 2 && (
        <div className="mt-6">
          <h2 className="font-display text-xl font-bold text-accent">Why it&apos;s so effective</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/80">{lesson.why_effective}</p>
          <div className="mt-5 space-y-3">
            {lesson.psychological_mechanisms.map((m, i) => (
              <div key={m.tactic} className="rounded-2xl border border-line/70 p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-soft text-xs font-bold text-accent">
                    {i + 1}
                  </span>
                  <p className="text-sm font-bold text-ink">{m.tactic}</p>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">{m.explanation}</p>
              </div>
            ))}
          </div>
          <button
            onClick={() => setStep(3)}
            className="mt-8 rounded-full bg-accent px-6 py-3 text-sm font-bold text-bg transition hover:bg-accent/90"
          >
            Get your immunity rule →
          </button>
        </div>
      )}

      {/* Step 3: Antibody */}
      {step === 3 && (
        <div className="mt-6">
          <h2 className="font-display text-xl font-bold text-accent">Your immunity rule</h2>
          <div className="mt-4 rounded-2xl bg-soft p-6">
            <p className="text-center text-base font-bold text-ink">{lesson.immunity_rule}</p>
          </div>
          <p className="mt-6 text-sm font-semibold text-ink">Exactly what to do</p>
          <ol className="mt-3 space-y-3">
            {lesson.immunity_steps.map((item, i) => (
              <li key={item} className="flex gap-3 text-sm text-ink/80">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-soft text-xs font-bold text-accent">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ol>
          <button
            onClick={() => setStep(4)}
            className="mt-8 rounded-full bg-accent px-6 py-3 text-sm font-bold text-bg transition hover:bg-accent/90"
          >
            Test yourself →
          </button>
        </div>
      )}

      {/* Step 4: Quiz */}
      {step === 4 && (
        <div className="mt-6">
          <h2 className="font-display text-xl font-bold text-accent">Final check</h2>
          <div className="mt-4 rounded-2xl border border-line/70 p-6">
            <p className="text-sm font-semibold text-ink">{lesson.quiz_question}</p>
          </div>
          <div className="mt-4 space-y-2">
            {lesson.quiz_options.map((opt) => {
              const isSelected = selectedAnswer === opt.id;
              const showResult = selectedAnswer !== null && isSelected;
              let classes = "border-line/70 hover:border-accent";
              if (showResult) {
                classes = opt.correct ? "border-accent bg-soft" : "border-danger bg-danger-soft";
              }
              return (
                <button
                  key={opt.id}
                  onClick={() => {
                    if (selectedAnswer) return;
                    setSelectedAnswer(opt.id);
                    // Fire-and-forget: this is what turns "lesson complete" into
                    // a real, persisted Guard Score + learning-streak update
                    // (see learn.py's record_progress). A failure here shouldn't
                    // block the lesson-complete screen the user already earned.
                    api.recordLearnProgress("daily", lesson.date).catch(() => {});
                  }}
                  disabled={selectedAnswer !== null}
                  className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition ${classes}`}
                >
                  <span className="font-mono text-sm font-bold text-muted">{opt.id.toUpperCase()}.</span>
                  <span className="flex-1 text-sm text-ink">{opt.text}</span>
                  {showResult && <span className="text-sm">{opt.correct ? "✓" : "✗"}</span>}
                </button>
              );
            })}
          </div>

          {selectedOption && (
            <div
              className={`mt-4 rounded-2xl border p-5 text-sm leading-relaxed ${
                selectedOption.correct ? "border-accent bg-soft text-ink" : "border-danger bg-danger-soft text-ink"
              }`}
            >
              {selectedOption.explanation}
            </div>
          )}

          {selectedOption && (
            <div className="mt-8 rounded-2xl border border-line/70 p-6 text-center">
              <p className="font-display text-lg font-bold text-accent">Lesson complete</p>
              <p className="mt-1 text-sm text-muted">
                You&apos;ve been inoculated against {lesson.threat_category.toLowerCase()} scams.
              </p>
              <Link
                href="/learn"
                className="mt-4 inline-block rounded-full bg-accent px-6 py-3 text-sm font-bold text-bg transition hover:bg-accent/90"
              >
                Back to Learn
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
