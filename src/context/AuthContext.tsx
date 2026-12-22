"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { authService, getValidToken, saveSession, SessionResult, SkezzodUser } from "@/lib/auth";
import { twoFactorService } from "@/lib/twofa";
import { PlanId } from "@/lib/plans";

/** What a sign-in/sign-up call resolves to: either the session is complete,
 *  the account has this app's own 2FA on and a code is needed (call
 *  completeTwoFactor(code) next), or — checked first, before any profile
 *  even exists yet — the Firebase account itself has NATIVE multi-factor
 *  auth enrolled (the same mechanism Ops Center admins use; call
 *  completeNativeMfa(code) next). The pending session in either case is
 *  held in memory only; nothing is persisted and no API call needs a token
 *  until the right code is verified. */
export type AuthStepResult =
  | { twoFactorRequired: false; nativeMfaRequired: false }
  | { twoFactorRequired: true; nativeMfaRequired: false }
  | { twoFactorRequired: false; nativeMfaRequired: true };

type PendingSession = SessionResult;

interface PendingNativeMfa {
  mfaPendingCredential: string;
  mfaEnrollmentId: string;
}

interface AuthContextValue {
  user: SkezzodUser | null;
  loading: boolean;
  twoFactorPending: boolean;
  nativeMfaPending: boolean;
  signUp: (name: string, email: string, password: string, plan: PlanId) => Promise<AuthStepResult>;
  signIn: (email: string, password: string) => Promise<AuthStepResult>;
  signInWithGoogle: (googleIdToken: string) => Promise<AuthStepResult>;
  completeTwoFactor: (code: string) => Promise<void>;
  cancelTwoFactor: () => void;
  completeNativeMfa: (code: string) => Promise<AuthStepResult>;
  cancelNativeMfa: () => void;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SkezzodUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<PendingSession | null>(null);
  const [pendingNativeMfa, setPendingNativeMfa] = useState<PendingNativeMfa | null>(null);

  const loadFromSession = useCallback(async (ignore?: { current: boolean }) => {
    try {
      const token = await getValidToken();
      if (!token) {
        if (!ignore?.current) setUser(null);
        return;
      }
      const profile = await authService.getProfile(token);
      if (!ignore?.current) setUser(profile);
    } catch {
      if (!ignore?.current) setUser(null);
    } finally {
      if (!ignore?.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const ignore = { current: false };
    // Loading the signed-in session on mount is a legitimate effect (reading
    // localStorage / calling the profile endpoint), guarded above against
    // setting state after unmount — not the derived-state anti-pattern this
    // rule otherwise targets.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadFromSession(ignore);
    return () => {
      ignore.current = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Shared by signUp/signIn/signInWithGoogle: either completes the session
   *  immediately, or — if the account has 2FA on — holds it in memory and
   *  asks for a code first. New signups never have 2FA on yet, but this is
   *  shared so sign-up doesn't need its own copy of the branch. */
  const finishPrimaryAuth = useCallback(
    (result: SessionResult): AuthStepResult => {
      if (result.user.totpEnabled) {
        setPending(result);
        return { twoFactorRequired: true, nativeMfaRequired: false };
      }
      saveSession(result.token, result.refreshToken, result.expiresIn);
      setUser(result.user);
      return { twoFactorRequired: false, nativeMfaRequired: false };
    },
    [],
  );

  const signUp = useCallback(
    async (name: string, email: string, password: string, plan: PlanId) => {
      const result = await authService.signUp(name, email, password, plan);
      return finishPrimaryAuth(result);
    },
    [finishPrimaryAuth],
  );

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthStepResult> => {
      const result = await authService.signIn(email, password);
      if ("nativeMfaRequired" in result) {
        setPendingNativeMfa({ mfaPendingCredential: result.mfaPendingCredential, mfaEnrollmentId: result.mfaEnrollmentId });
        return { twoFactorRequired: false, nativeMfaRequired: true };
      }
      return finishPrimaryAuth(result);
    },
    [finishPrimaryAuth],
  );

  const signInWithGoogle = useCallback(
    async (googleIdToken: string): Promise<AuthStepResult> => {
      const result = await authService.signInWithGoogle(googleIdToken);
      if ("nativeMfaRequired" in result) {
        setPendingNativeMfa({ mfaPendingCredential: result.mfaPendingCredential, mfaEnrollmentId: result.mfaEnrollmentId });
        return { twoFactorRequired: false, nativeMfaRequired: true };
      }
      return finishPrimaryAuth(result);
    },
    [finishPrimaryAuth],
  );

  const completeTwoFactor = useCallback(
    async (code: string) => {
      if (!pending) throw new Error("Nothing to verify. Please sign in again.");
      await twoFactorService.verify(pending.token, code);
      await saveSession(pending.token, pending.refreshToken, pending.expiresIn);
      setUser(pending.user);
      setPending(null);
    },
    [pending],
  );

  const cancelTwoFactor = useCallback(() => {
    setPending(null);
  }, []);

  /** Step 2 of a native-MFA challenge (see SignInResult in lib/auth.ts).
   *  Can itself resolve into this app's own 2FA step — a user could have
   *  both enrolled — so it returns an AuthStepResult just like signIn, and
   *  the caller follows the same twoFactorRequired branch it already has. */
  const completeNativeMfa = useCallback(
    async (code: string): Promise<AuthStepResult> => {
      if (!pendingNativeMfa) throw new Error("Nothing to verify. Please sign in again.");
      const result = await authService.completeMfaSignIn(
        pendingNativeMfa.mfaPendingCredential,
        pendingNativeMfa.mfaEnrollmentId,
        code,
      );
      setPendingNativeMfa(null);
      return finishPrimaryAuth(result);
    },
    [pendingNativeMfa, finishPrimaryAuth],
  );

  const cancelNativeMfa = useCallback(() => {
    setPendingNativeMfa(null);
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setUser(null);
    setPending(null);
    setPendingNativeMfa(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        twoFactorPending: pending !== null,
        nativeMfaPending: pendingNativeMfa !== null,
        signUp,
        signIn,
        signInWithGoogle,
        completeTwoFactor,
        cancelTwoFactor,
        completeNativeMfa,
        cancelNativeMfa,
        signOut,
        refreshProfile: loadFromSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
