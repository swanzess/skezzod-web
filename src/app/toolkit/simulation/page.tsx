"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

interface Challenge {
  id: string;
  title: string;
  scenario: string;
  options: { label: string; correct: boolean; feedback: string }[];
}

const CHALLENGES: Challenge[] = [
  {
    id: "bank-text",
    title: "Challenge 1 · Bank text",
    scenario: "“Your account is locked. Click here to verify.”",
    options: [
      { label: "Tap the link in the text", correct: false, feedback: "Not recommended — a real bank never needs you to verify through a link in a text message." },
      { label: "Open your bank's official app instead", correct: true, feedback: "Correct — verify independently, through a channel you know is real." },
    ],
  },
  {
    id: "family-emergency",
    title: "Challenge 2 · Family emergency call",
    scenario: "A caller claiming to be a relative, sounding distressed, requests urgent payment and says not to tell anyone.",
    options: [
      { label: "Send payment immediately", correct: false, feedback: "Not recommended — urgency and secrecy are the two biggest red flags in this scam." },
      { label: "Hang up and call them back on a known number", correct: true, feedback: "Correct — confirm independently before acting. This is exactly what a family safety phrase is for." },
    ],
  },
  {
    id: "gift-card-boss",
    title: "Challenge 3 · “Urgent” email from your boss",
    scenario: "An email, supposedly from your boss, asks you to quietly buy gift cards for a client and send the codes right away.",
    options: [
      { label: "Buy the gift cards to be helpful", correct: false, feedback: "Not recommended — no legitimate employer asks for gift cards, and real urgency doesn't require secrecy." },
      { label: "Call or message your boss directly to confirm", correct: true, feedback: "Correct — a quick check on a separate channel stops this every time." },
    ],
  },
];

export default function SimulationPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [picked, setPicked] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  const answered = Object.keys(picked).length;
  const correct = CHALLENGES.filter((c) => picked[c.id] !== undefined && c.options[picked[c.id]].correct).length;

  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-accent">Scam simulation challenges</h1>
      <p className="mt-2 text-sm text-muted">
        Practice the decision, not just the facts. Pick what you&apos;d actually do in each scenario.
      </p>

      {answered > 0 && (
        <p className="mt-4 text-sm font-semibold text-accent">
          {correct} of {answered} answered correctly so far.
        </p>
      )}

      <div className="mt-6 flex flex-col gap-4">
        {CHALLENGES.map((c) => {
          const choice = picked[c.id];
          return (
            <div key={c.id} className="rounded-2xl border border-line/70 p-6">
              <p className="font-display text-lg font-bold text-ink">{c.title}</p>
              <p className="mt-2 rounded-xl bg-soft p-4 text-sm italic text-ink/80">{c.scenario}</p>
              <div className="mt-4 flex flex-col gap-2">
                {c.options.map((opt, i) => {
                  const isPicked = choice === i;
                  return (
                    <button
                      key={i}
                      onClick={() => setPicked((p) => ({ ...p, [c.id]: i }))}
                      disabled={choice !== undefined}
                      className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition disabled:cursor-default ${
                        isPicked
                          ? opt.correct
                            ? "border-accent bg-soft text-accent"
                            : "border-danger bg-danger-soft text-danger"
                          : "border-line text-ink/80 hover:border-accent"
                      } ${choice !== undefined && !isPicked ? "opacity-50" : ""}`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {choice !== undefined && (
                <p className="mt-3 text-sm text-ink/75">{c.options[choice].feedback}</p>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-8 text-sm text-muted">Scores here stay on this device for now and aren&apos;t saved to your account.</p>
      <Link href="/learn/quiz" className="mt-2 inline-block text-sm font-semibold text-accent">
        ← Try the original Spot the Scam quiz too
      </Link>
    </div>
  );
}
