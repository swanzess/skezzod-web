"use client";

/**
 * ToolkitContext — the signed-in user's safety-toolkit preferences
 * (easy-read mode, language, alert categories, safety checklist, family
 * safety-phrase acknowledgment), backed by GET/PATCH /api/v1/toolkit/preferences.
 *
 * Fetched once per sign-in and cached here so every toolkit page (and the
 * easy-read effect below) shares one copy instead of each page fetching it
 * separately. update() is optimistic — it applies the patch to local state
 * immediately so toggles feel instant, then persists it; on failure it
 * rolls back and surfaces the error to the caller.
 *
 * easy_read is applied globally via a `data-easy-read` attribute on
 * <html>, mirrored by the CSS in globals.css — it has to live above any
 * single page since it affects the whole app's type scale, not just the
 * toolkit section itself.
 */
import {
  createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode,
} from "react";
import { useAuth } from "@/context/AuthContext";
import { api, ToolkitPreferences, ToolkitPreferencesUpdate } from "@/lib/api";

const DEFAULTS: ToolkitPreferences = {
  easy_read: false,
  language: "en",
  alert_categories: [],
  safety_checklist: {},
  family_phrase_ack: false,
  shares_learning_progress: false,
};

interface ToolkitCtx {
  prefs: ToolkitPreferences;
  loading: boolean;
  error: string | null;
  update: (patch: ToolkitPreferencesUpdate) => Promise<void>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<ToolkitCtx>({
  prefs: DEFAULTS,
  loading: true,
  error: null,
  update: async () => {},
  refresh: async () => {},
});

export function ToolkitProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [prefs, setPrefs] = useState<ToolkitPreferences>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loadedForUid = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const fresh = await api.getToolkitPreferences();
      setPrefs(fresh);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your toolkit preferences.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      loadedForUid.current = null;
      // Resets to the signed-out default the moment there's no user to load
      // preferences for — a direct reaction to the auth state this effect
      // already depends on, not derived-state recomputation.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPrefs(DEFAULTS);
      setLoading(false);
      return;
    }
    if (loadedForUid.current === user.id) return;
    loadedForUid.current = user.id;
    refresh();
  }, [user, refresh]);

  useEffect(() => {
    try {
      document.documentElement.toggleAttribute("data-easy-read", prefs.easy_read);
    } catch {
      /* no-op — SSR or a locked-down environment; the page just keeps its default type scale */
    }
  }, [prefs.easy_read]);

  const update = useCallback(
    async (patch: ToolkitPreferencesUpdate) => {
      const previous = prefs;
      setPrefs((cur) => ({
        ...cur,
        ...patch,
        safety_checklist: patch.safety_checklist
          ? { ...cur.safety_checklist, ...patch.safety_checklist }
          : cur.safety_checklist,
      }));
      try {
        const saved = await api.updateToolkitPreferences(patch);
        setPrefs(saved);
      } catch (err) {
        setPrefs(previous);
        throw err instanceof Error ? err : new Error("Could not save that preference.");
      }
    },
    [prefs],
  );

  return <Ctx.Provider value={{ prefs, loading, error, update, refresh }}>{children}</Ctx.Provider>;
}

export function useToolkit() {
  return useContext(Ctx);
}
