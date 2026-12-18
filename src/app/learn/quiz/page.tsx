"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { api, QuizMessage } from "@/lib/api";

const DIFFICULTY_LABEL = ["", "Easy", "Medium", "Hard"];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function SpotTheScamPage() {
  const [messages, setMessages] = useState<QuizMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [userAnswer, setUserAnswer] = useState<boolean | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const progressRecorded = useRef(false);

  useEffect(() => {
    // Records a "quiz" lesson completion once per finished round — this is
    // what makes the quiz award real, persisted Guard Score (see
    // learn.py's record_progress). Quiz completions award points but never
    // move the family learning streak — only the daily lesson does that.
    if (gameOver && !progressRecorded.current) {
      progressRecorded.current = true;
      api.recordLearnProgress("quiz", "spot_the_scam").catch(() => {});
    }
  }, [gameOver]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getQuiz();
        if (cancelled) return;
        setMessages(shuffle(res));
        setError(false);
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const current = messages[index];
  const isCorrect = userAnswer === current?.is_scam;

  function handleAnswer(isScam: boolean) {
    if (answered || !current) return;
    setUserAnswer(isScam);
    setAnswered(true);
    const correct = isScam === current.is_scam;
    if (correct) {
      setScore((s) => s + (1 + streak));
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
  }

  function nextCard() {
    if (index >= messages.length - 1) {
      setGameOver(true);
      return;
    }
    setIndex((i) => i + 1);
    setAnswered(false);
    setUserAnswer(null);
  }

  function playAgain() {
    setMessages((m) => shuffle(m));
    setIndex(0);
    setScore(0);
    setStreak(0);
    setAnswered(false);
    setUserAnswer(null);
    setGameOver(false);
    progressRecorded.current = false;
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-lg px-5 py-20 text-center">
        <p className="text-sm text-muted">Loading…</p>
      </div>
    );
  }

  if (error || messages.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-5 py-20 text-center">
        <p className="text-sm text-muted">Couldn&apos;t load the quiz right now. Try again shortly.</p>
        <Link href="/learn" className="mt-6 inline-block text-sm text-muted hover:text-accent">
          ← Back to Learn
        </Link>
      </div>
    );
  }

  if (gameOver) {
    const pct = Math.round((score / (messages.length * 2)) * 100);
    const headline = pct >= 70 ? "Excellent — your scam detection is sharp." : pct >= 50 ? "Good. Keep practicing the harder ones." : "More practice will sharpen your detection instincts.";
    const emoji = pct >= 70 ? "🏆" : pct >= 50 ? "🎯" : "📚";
    return (
      <div className="mx-auto max-w-lg px-5 py-20 text-center">
        <p className="text-5xl">{emoji}</p>
        <h1 className="mt-4 font-display text-2xl font-bold text-ink">Quiz Complete!</h1>
        <p className="mt-6 font-mono text-5xl font-black text-accent">{score}</p>
        <p className="font-mono text-xs text-muted">points</p>
        <p className="mx-auto mt-6 max-w-sm text-sm leading-relaxed text-ink/75">{headline}</p>
        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            onClick={playAgain}
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90"
          >
            Play Again
          </button>
          <Link href="/learn" className="text-sm text-muted hover:text-accent">
            Back to Learn
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-5 py-12">
      <Link href="/learn" className="text-xs font-semibold text-muted hover:text-accent">
        ← Learn
      </Link>

      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="flex-1">
          <p className="font-mono text-xs text-muted">
            {index + 1} / {messages.length}
          </p>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-soft">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${((index + 1) / messages.length) * 100}%` }}
            />
          </div>
        </div>
        <div className="flex items-center gap-3 font-mono text-sm">
          <span className="font-bold text-accent">⚡ {score}</span>
          {streak > 1 && <span className="text-[#B45309]">🔥 {streak}x</span>}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1.5">
        {[1, 2, 3].map((d) => (
          <span
            key={d}
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: d <= current.difficulty ? "var(--accent)" : "var(--line)" }}
          />
        ))}
        <span className="ml-1 font-mono text-[11px] text-muted">{DIFFICULTY_LABEL[current.difficulty]}</span>
      </div>

      <div className="mt-4 min-h-[180px] rounded-2xl border border-line/70 bg-surface p-5">
        <span className="inline-block rounded bg-soft px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-muted">
          {current.type}
        </span>
        {current.type === "EMAIL" && (
          <p className="mt-2 font-mono text-xs text-muted">
            FROM: <span className="text-ink">{current.sender}</span>
          </p>
        )}
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink">{current.content}</p>
        {current.type === "SMS" && <p className="mt-3 font-mono text-[11px] text-muted">Sender: {current.sender}</p>}
      </div>

      {!answered ? (
        <div className="mt-4 flex gap-3">
          <button
            onClick={() => handleAnswer(false)}
            className="flex-1 rounded-2xl border-2 p-4 text-center transition hover:opacity-80"
            style={{ borderColor: "rgba(26,122,74,0.4)", backgroundColor: "rgba(26,122,74,0.07)" }}
          >
            <p className="text-2xl">✓</p>
            <p className="mt-1 font-mono text-sm font-bold text-ink">REAL</p>
            <p className="text-xs text-muted">Looks legitimate</p>
          </button>
          <button
            onClick={() => handleAnswer(true)}
            className="flex-1 rounded-2xl border-2 p-4 text-center transition hover:opacity-80"
            style={{ borderColor: "color-mix(in srgb, var(--danger) 45%, transparent)", backgroundColor: "color-mix(in srgb, var(--danger) 8%, transparent)" }}
          >
            <p className="text-2xl">⚑</p>
            <p className="mt-1 font-mono text-sm font-bold text-ink">SCAM</p>
            <p className="text-xs text-muted">Something&apos;s off</p>
          </button>
        </div>
      ) : (
        <div
          className="mt-4 rounded-2xl border-2 p-5"
          style={{
            borderColor: isCorrect ? "rgba(26,122,74,0.4)" : "color-mix(in srgb, var(--danger) 45%, transparent)",
            backgroundColor: isCorrect ? "rgba(26,122,74,0.07)" : "color-mix(in srgb, var(--danger) 7%, transparent)",
          }}
        >
          <p className="text-lg font-black" style={{ color: isCorrect ? "#1A7A4A" : "var(--danger)" }}>
            {isCorrect ? "✓ Correct!" : "✗ Missed it"}
          </p>
          <p className="mt-1 font-mono text-[11px] tracking-wide text-muted">{current.category}</p>
          <p className="mt-3 text-sm leading-relaxed text-ink/80">{current.explanation}</p>
          {current.flags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {current.flags.map((f) => (
                <span
                  key={f}
                  className="rounded-full px-2.5 py-1 text-xs font-semibold"
                  style={{ color: "var(--danger)", backgroundColor: "color-mix(in srgb, var(--danger) 10%, transparent)" }}
                >
                  ⚑ {f}
                </span>
              ))}
            </div>
          )}
          <button
            onClick={nextCard}
            className="mt-4 w-full rounded-xl bg-accent py-3 text-sm font-bold text-bg transition hover:bg-accent/90"
          >
            {index < messages.length - 1 ? "Next message →" : "See results →"}
          </button>
        </div>
      )}
    </div>
  );
}
