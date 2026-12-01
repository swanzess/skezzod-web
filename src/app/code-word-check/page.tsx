"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, CodewordCheckResult } from "@/lib/api";

type Stage = "loading" | "setup" | "prompt" | "result";

export default function CodeWordCheckPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  const [stage, setStage] = useState<Stage>("loading");
  const [codeword, setCodeword] = useState("");
  const [result, setResult] = useState<CodewordCheckResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    api
      .getFamilyCodewordStatus()
      .then((status) => setStage(status.is_set ? "prompt" : "setup"))
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Could not load your code word setup.");
        setStage("setup");
      });
  }, [user]);

  async function onSetCodeword(e: React.FormEvent) {
    e.preventDefault();
    if (!codeword.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await api.setFamilyCodeword(codeword.trim());
      setCodeword("");
      setStage("prompt");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your code word. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onCheck(outcome: CodewordCheckResult) {
    setBusy(true);
    setError(null);
    try {
      await api.logCodewordVerify(outcome);
      setResult(outcome);
      setStage("result");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not record that check. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function checkAgain() {
    setResult(null);
    setStage("prompt");
  }

  if (loading || !user || stage === "loading") {
    return <div className="mx-auto max-w-xl px-5 py-16 text-sm text-nh-charcoal/50">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-nh-navy">Family code word check</h1>
      <p className="mt-2 text-sm text-nh-charcoal/60">
        A shared secret word only your family knows — ask for it before trusting an urgent call or message claiming
        to be a relative in trouble.
      </p>

      {error && <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</p>}

      {stage === "setup" && (
        <form onSubmit={onSetCodeword} className="mt-8 flex flex-col gap-4 rounded-2xl border border-nh-lavender/70 p-6">
          <p className="text-sm font-semibold text-nh-charcoal">
            You haven&apos;t set a family code word yet. Pick one everyone in the family will remember — and never
            share over text or social media.
          </p>
          <input
            required
            autoFocus
            value={codeword}
            onChange={(e) => setCodeword(e.target.value)}
            placeholder="e.g. a word only your family would know"
            className="rounded-xl border border-nh-lavender px-4 py-3 text-sm focus:border-nh-navy focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy || !codeword.trim()}
            className="self-start rounded-full bg-nh-navy px-6 py-3 text-sm font-bold text-white transition hover:bg-nh-navy/90 disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save code word"}
          </button>
        </form>
      )}

      {stage === "prompt" && (
        <div className="mt-8 rounded-2xl border border-nh-lavender/70 p-6">
          <p className="font-display text-lg font-bold text-nh-navy">Ask them for the code word now</p>
          <p className="mt-2 text-sm text-nh-charcoal/70">
            If someone is calling or texting claiming to be a family member in an emergency, stop and ask for the
            family code word before doing anything else — especially before sending money or gift cards.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => onCheck("pass")}
              disabled={busy}
              className="rounded-full bg-[#1A7A4A] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1A7A4A]/90 disabled:opacity-50"
            >
              They gave the right word
            </button>
            <button
              onClick={() => onCheck("fail")}
              disabled={busy}
              className="rounded-full bg-[#B42318] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#B42318]/90 disabled:opacity-50"
            >
              They couldn&apos;t say it
            </button>
          </div>
        </div>
      )}

      {stage === "result" && result === "pass" && (
        <div className="mt-8 rounded-2xl border border-[#1A7A4A]/30 bg-[#EAF6EE] p-6">
          <p className="font-display text-lg font-bold text-[#1A7A4A]">Confirmed — that checks out</p>
          <p className="mt-2 text-sm text-nh-charcoal/75">
            They knew the family code word. It&apos;s reasonable to trust this is really who they say they are.
          </p>
          <button onClick={checkAgain} className="mt-5 text-sm font-semibold text-nh-navy">
            Run another check →
          </button>
        </div>
      )}

      {stage === "result" && result === "fail" && (
        <div className="mt-8 rounded-2xl border border-[#B42318]/30 bg-[#FDECEC] p-6">
          <p className="font-display text-lg font-bold text-[#B42318]">This looks like a scam</p>
          <p className="mt-2 text-sm leading-relaxed text-nh-charcoal/75">
            They didn&apos;t know the family code word. Do not send money, gift cards, or personal information.
            Hang up or stop replying, then call that family member back yourself on a number you already know is
            theirs — not a number they gave you — to confirm what&apos;s really going on.
          </p>
          <button onClick={checkAgain} className="mt-5 text-sm font-semibold text-nh-navy">
            Run another check →
          </button>
        </div>
      )}
    </div>
  );
}
