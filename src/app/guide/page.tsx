"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  api,
  ApiError,
  GuideContextKind,
  GuideContextRef,
  GuideMessage,
  GuideSuggestedAction,
} from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";

const VALID_CONTEXT_KINDS: GuideContextKind[] = [
  "history_entry",
  "recovery_category",
  "verify_guide",
  "safety_assist_scenario",
];

const DEFAULT_DISCLAIMER =
  "NeriNest Guide is an automated AI companion, not a human, a lawyer, or a guarantee of recovering money. It can't see or discuss your Vault contents, and it never takes actions on your account for you.";

/**
 * NeriNest Guide — the one genuinely conversational feature in the app
 * (item 2). Ordinary auth-gated toolkit page, same posture as Verify (no
 * "free, no registration barrier" requirement — that's specific to Safety
 * Assist, item 4).
 *
 * Stateless backend: this page holds the whole conversation in local state
 * and resends it every turn, rather than the backend persisting a
 * transcript — same reasoning as the backend's GuideMessage docstring.
 *
 * An optional ?context_kind=&context_id= pair lets another page deep-link
 * in with context (e.g. the Verify guide detail page's "Ask Guide about
 * this" link) — resolved server-side, never trusted as raw text here.
 */
function GuideChat() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();

  const [messages, setMessages] = useState<GuideMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestedActions, setSuggestedActions] = useState<GuideSuggestedAction[]>([]);
  const [disclaimer, setDisclaimer] = useState(DEFAULT_DISCLAIMER);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/signin");
  }, [authLoading, user, router]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const rawKind = searchParams.get("context_kind");
  const rawId = searchParams.get("context_id");
  const contextRef: GuideContextRef | undefined =
    rawKind && rawId && (VALID_CONTEXT_KINDS as string[]).includes(rawKind)
      ? { kind: rawKind as GuideContextKind, ref_id: rawId }
      : undefined;

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    const nextMessages: GuideMessage[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setError(null);
    setSending(true);
    try {
      const resp = await api.sendGuideMessage(nextMessages, contextRef);
      setMessages([...nextMessages, { role: "assistant", content: resp.reply }]);
      setSuggestedActions(resp.suggested_actions);
      setDisclaimer(resp.disclaimer);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Couldn't reach NeriNest Guide right now. Please try again."
      );
    } finally {
      setSending(false);
    }
  }

  if (authLoading || !user) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="NeriNest Ultimate / next generation"
        title="NeriNest Guide"
        description="Ask about a verdict you already have, or what to verify next. Guide explains and points you to the right tool — it never issues a new verdict of its own."
      />

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-line/70 p-4 min-h-[16rem]">
        {messages.length === 0 && (
          <p className="text-sm leading-relaxed text-ink/70">
            {contextRef
              ? "I can see what you were just looking at — ask me anything about it, or anything else on your mind."
              : "Hi — I'm NeriNest Guide. Ask me about a check result, what to verify next, or what to do about a situation that's worrying you."}
          </p>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={
              m.role === "user"
                ? "self-end max-w-[85%] rounded-2xl bg-accent px-4 py-2.5 text-sm text-white"
                : "self-start max-w-[85%] rounded-2xl bg-soft px-4 py-2.5 text-sm text-ink"
            }
          >
            {m.content}
          </div>
        ))}

        {sending && (
          <div className="self-start max-w-[85%] rounded-2xl bg-soft px-4 py-2.5 text-sm text-muted">
            Thinking…
          </div>
        )}

        {error && <p className="text-sm font-semibold text-danger">{error}</p>}

        <div ref={bottomRef} />
      </div>

      {suggestedActions.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {suggestedActions.map((action) =>
            action.kind === "internal_route" ? (
              <Link
                key={action.label}
                href={action.target}
                className="rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-accent"
              >
                {action.label} →
              </Link>
            ) : (
              <a
                key={action.label}
                href={action.target}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-accent"
              >
                {action.label} ↗
              </a>
            )
          )}
        </div>
      )}

      <form onSubmit={handleSend} className="mt-4 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask NeriNest Guide…"
          disabled={sending}
          className="flex-1 rounded-full border border-line px-4 py-2.5 text-sm text-ink outline-none focus:border-accent disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          Send
        </button>
      </form>

      <div className="mt-6 rounded-2xl bg-soft p-4 text-sm leading-relaxed text-ink">
        {disclaimer}
      </div>
    </div>
  );
}

export default function GuidePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading…</div>}>
      <GuideChat />
    </Suspense>
  );
}
