"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, VaultCategory, VaultItemDetail, VaultItemSummary } from "@/lib/api";

const CATEGORY_LABEL: Record<VaultCategory, string> = {
  password: "Password",
  identity: "Identity document",
  financial: "Financial",
  note: "Note",
  emergency: "Emergency info",
  recovery: "Account recovery",
};

const CATEGORIES = Object.keys(CATEGORY_LABEL) as VaultCategory[];

function NewItemForm({ onCreated }: { onCreated: () => void }) {
  const [category, setCategory] = useState<VaultCategory>("password");
  const [label, setLabel] = useState("");
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!label.trim() || !value.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await api.createVaultItem(category, label.trim(), value.trim());
      setLabel("");
      setValue("");
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save that item.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 rounded-2xl border border-line/70 p-6">
      <p className="font-display text-lg font-bold text-accent">Add to your vault</p>
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value as VaultCategory)}
        className="rounded-xl border border-line px-4 py-2.5 text-sm focus:border-accent focus:outline-none"
      >
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {CATEGORY_LABEL[c]}
          </option>
        ))}
      </select>
      <input
        required
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="Label — e.g. “Bank login”, “Passport number”"
        className="rounded-xl border border-line px-4 py-2.5 text-sm focus:border-accent focus:outline-none"
      />
      <textarea
        required
        rows={3}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="The actual password, note, or details to store"
        className="rounded-xl border border-line px-4 py-2.5 text-sm focus:border-accent focus:outline-none"
      />
      <p className="text-xs text-muted">
        Encrypted before it&apos;s stored. Only you (or a circle member you approve for emergency access) can
        reveal it.
      </p>
      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="self-start rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
      >
        {busy ? "Saving…" : "Save to vault"}
      </button>
    </form>
  );
}

function VaultRow({ item, onChanged }: { item: VaultItemSummary; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<VaultItemDetail | null>(null);
  const [label, setLabel] = useState(item.label);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function reveal() {
    if (open) {
      setOpen(false);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const d = await api.getVaultItem(item.id);
      setDetail(d);
      setValue(d.value);
      setOpen(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reveal that item.");
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setBusy(true);
    setError(null);
    try {
      await api.updateVaultItem(item.id, { label: label.trim(), value: value.trim() });
      onChanged();
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your changes.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      await api.deleteVaultItem(item.id);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete that item.");
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-line/70 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="rounded-full bg-soft px-3 py-1 text-xs font-bold uppercase tracking-wide text-accent">
            {CATEGORY_LABEL[item.category]}
          </span>
          <p className="mt-2 font-semibold text-ink">{item.label}</p>
          <p className="text-xs text-muted">Updated {new Date(item.updated_at).toLocaleDateString()}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={reveal}
            disabled={busy}
            className="rounded-full bg-soft/40 px-4 py-2 text-xs font-bold text-ink/70 transition hover:bg-soft/60 disabled:opacity-50"
          >
            {open ? "Hide" : "Reveal"}
          </button>
          <button
            onClick={remove}
            disabled={busy}
            className="rounded-full bg-danger-soft px-4 py-2 text-xs font-bold text-danger transition disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </div>

      {error && <p className="mt-3 text-sm font-semibold text-danger">{error}</p>}

      {open && detail && (
        <div className="mt-4 flex flex-col gap-3 border-t border-line/60 pt-4">
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="rounded-xl border border-line px-4 py-2 text-sm focus:border-accent focus:outline-none"
          />
          <textarea
            rows={3}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="rounded-xl border border-line px-4 py-2 font-mono text-sm focus:border-accent focus:outline-none"
          />
          <button
            onClick={save}
            disabled={busy}
            className="self-start rounded-full bg-accent px-5 py-2 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save changes"}
          </button>
        </div>
      )}
    </div>
  );
}

export default function VaultPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [items, setItems] = useState<VaultItemSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  async function load() {
    try {
      const res = await api.listVaultItems();
      setItems(res.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load your vault.");
    }
  }

  useEffect(() => {
    // A legitimate data-fetch effect (loads this page's data once a
    // signed-in user is known), not the derived-state anti-pattern this
    // repo's lint rule otherwise targets.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (user) load();
  }, [user]);

  if (loading || !user) {
    return <div className="mx-auto max-w-3xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Personal security</p>
      <h1 className="mt-1.5 font-display text-3xl font-bold text-ink">Your digital vault</h1>
      <p className="mt-2 text-sm text-muted">
        Passwords, identity documents, and emergency notes — encrypted and only decrypted when you reveal an
        item yourself.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/toolkit/emergency"
          className="rounded-full border border-line px-4 py-2 text-xs font-bold text-ink/70 transition hover:border-accent hover:text-accent"
        >
          Emergency vault access →
        </Link>
      </div>

      <NewItemForm onCreated={load} />

      {error && <p className="mt-6 text-sm font-semibold text-danger">{error}</p>}

      <div className="mt-8 flex flex-col gap-4">
        {items === null && <p className="text-sm text-muted">Loading your vault…</p>}
        {items !== null && items.length === 0 && (
          <p className="text-sm text-muted">Nothing saved yet — add your first item above.</p>
        )}
        {items?.map((item) => (
          <VaultRow key={item.id} item={item} onChanged={load} />
        ))}
      </div>
    </div>
  );
}
