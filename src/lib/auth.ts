/**
 * Nerinest (web) — Auth Service
 * Firebase Identity Toolkit REST API — no SDK needed.
 * Direct port of skezzod-app's src/services/auth.ts so both clients use
 * the exact same backend contract.
 */
import { ENV } from "./env";
import { storage } from "./storage";

const FB_BASE = "https://identitytoolkit.googleapis.com/v1/accounts";
const IDTOOLKIT_V2 = "https://identitytoolkit.googleapis.com/v2/accounts";
const API = ENV.API_URL.replace(/\/$/, "");

export interface SkezzodUser {
  id: string;
  name: string;
  email: string;
  plan: "free" | "personal" | "family" | "familyplus";
  guardScore: number;
  joinedAt: string;
  totpEnabled: boolean;
  autoProtectMessages: boolean;
  autoProtectMedia: boolean;
}

function friendlyError(msg: string): string {
  if (msg.includes("EMAIL_EXISTS")) return "An account with this email already exists.";
  if (msg.includes("EMAIL_NOT_FOUND")) return "No account found with this email.";
  if (msg.includes("INVALID_PASSWORD")) return "Incorrect password. Please try again.";
  if (msg.includes("INVALID_LOGIN_CREDENTIALS")) return "Incorrect email or password.";
  if (msg.includes("INVALID_EMAIL")) return "Please enter a valid email address.";
  if (msg.includes("TOO_MANY_ATTEMPTS")) return "Too many attempts. Please try again later.";
  if (msg.includes("WEAK_PASSWORD")) return "Password must be at least 6 characters.";
  if (msg.includes("INVALID_IDP_RESPONSE")) return "Google sign-in didn't go through. Please try again.";
  if (msg.includes("CREDENTIAL_TOO_OLD_LOGIN_AGAIN")) return "For your security, please sign out and back in, then try again.";
  if (msg.includes("USER_NOT_FOUND")) return "Session expired. Please sign in again.";
  if (msg.includes("INVALID_CODE") || msg.toLowerCase().includes("invalid-verification-code")) {
    return "That code didn't work. Please try again.";
  }
  if (msg.includes("SESSION_EXPIRED") || msg.includes("INVALID_SESSION_INFO")) {
    return "That didn't go through in time. Please sign in again.";
  }
  return "Something went wrong. Please try again.";
}

async function fbRequest(endpoint: string, body: object) {
  const key = ENV.FIREBASE_API_KEY;
  if (!key) throw new Error("App not configured. Please contact support.");
  const res = await fetch(`${FB_BASE}:${endpoint}?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, returnSecureToken: true }),
  });
  const data = await res.json();
  if (data.error) throw new Error(friendlyError(data.error.message ?? ""));
  return data;
}

// v2 endpoint used only for finishing a native-MFA challenge (see
// completeMfaSignIn below) — everything else in this file is v1.
async function fbRequestV2(path: string, body: object) {
  const key = ENV.FIREBASE_API_KEY;
  if (!key) throw new Error("App not configured. Please contact support.");
  const res = await fetch(`${IDTOOLKIT_V2}/${path}?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (data.error) throw new Error(friendlyError(data.error.message ?? ""));
  return data;
}

// ── Session renewal ─────────────────────────────────────────────────────
let renewing: Promise<string | null> | null = null;

async function renewSession(): Promise<string | null> {
  const refresh = await storage.getRefreshToken();
  const current = await storage.getAuthToken();
  if (!refresh) return current;
  const key = ENV.FIREBASE_API_KEY;
  if (!key) return current;
  let res: Response;
  try {
    res = await fetch(`https://securetoken.googleapis.com/v1/token?key=${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(refresh)}`,
    });
  } catch {
    return current; // offline — let the request try and fail normally
  }
  if (!res.ok) {
    if (res.status >= 500) return current;
    return null; // Firebase says this login is no longer valid
  }
  const d = await res.json();
  await storage.saveAuthToken(d.id_token);
  if (d.refresh_token) await storage.saveRefreshToken(d.refresh_token);
  await storage.saveTokenExpiry(String(Date.now() + (Number(d.expires_in) || 3600) * 1000));
  return d.id_token as string;
}

/** The signed-in user's current ID token, renewed first if about to expire. Null = signed out. */
export async function getValidToken(): Promise<string | null> {
  const token = await storage.getAuthToken();
  if (!token) return null;
  const expiry = Number((await storage.getTokenExpiry()) ?? 0);
  if (expiry && Date.now() < expiry - 60_000) return token;
  if (!renewing) renewing = renewSession().finally(() => { renewing = null; });
  return renewing;
}

export async function saveSession(token: string, refreshToken: string | undefined, expiresInSec: number) {
  await storage.saveAuthToken(token);
  if (refreshToken) await storage.saveRefreshToken(refreshToken);
  await storage.saveTokenExpiry(String(Date.now() + (expiresInSec || 3600) * 1000));
}

export interface SessionResult {
  token: string;
  refreshToken: string | undefined;
  expiresIn: number;
  user: SkezzodUser;
}

/** Returned by signIn/signInWithGoogle in place of a SessionResult when the
 *  Firebase account being signed into has NATIVE multi-factor auth enrolled
 *  (see lib/opsAuth.ts's enrollment flow — this is the same mechanism Ops
 *  Center admins use, distinct from this app's own customer-facing 2FA
 *  below). Identity Toolkit returns this — no idToken yet — instead of an
 *  `error`, so it has to be checked for explicitly; otherwise `fb.idToken`
 *  would silently be undefined and get sent as a literal "Bearer undefined"
 *  to the backend. Caller must follow up with completeMfaSignIn(). */
export interface NativeMfaRequired {
  nativeMfaRequired: true;
  mfaPendingCredential: string;
  mfaEnrollmentId: string;
}

export type SignInResult = SessionResult | NativeMfaRequired;

export const authService = {
  async signUp(name: string, email: string, password: string, plan: string): Promise<SessionResult> {
    const fb = await fbRequest("signUp", { email, password });
    const res = await fetch(`${API}/api/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${fb.idToken}` },
      body: JSON.stringify({ display_name: name, plan }),
    });
    let user: SkezzodUser;
    if (res.ok) {
      const d = await res.json();
      user = {
        id: d.id ?? fb.localId,
        name: d.name ?? name,
        email: d.email ?? fb.email,
        plan: d.plan ?? "free",
        guardScore: d.guard_score ?? 50,
        joinedAt: d.joined_at ?? new Date().toISOString(),
        totpEnabled: Boolean(d.totp_enabled),
        autoProtectMessages: Boolean(d.auto_protect_messages),
        autoProtectMedia: Boolean(d.auto_protect_media),
      };
    } else {
      try {
        user = await authService.getProfile(fb.idToken as string);
      } catch {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as { detail?: string }).detail ?? "Registration failed.");
      }
    }
    return {
      token: fb.idToken as string,
      refreshToken: fb.refreshToken as string | undefined,
      expiresIn: Number(fb.expiresIn) || 3600,
      user,
    };
  },

  async signIn(email: string, password: string): Promise<SignInResult> {
    const fb = await fbRequest("signInWithPassword", { email, password });
    if (fb.mfaPendingCredential) {
      const info = (fb.mfaInfo || [])[0];
      return {
        nativeMfaRequired: true,
        mfaPendingCredential: fb.mfaPendingCredential,
        mfaEnrollmentId: info?.mfaEnrollmentId ?? "",
      };
    }
    const user = await authService.getProfile(fb.idToken as string);
    return {
      token: fb.idToken as string,
      refreshToken: fb.refreshToken as string | undefined,
      expiresIn: Number(fb.expiresIn) || 3600,
      user,
    };
  },

  /**
   * Google sign-in/sign-up. `googleIdToken` is the JWT credential Google
   * Identity Services hands back in its callback (see GoogleSignInButton) —
   * exchanged here for Firebase tokens via Identity Toolkit's generic
   * federated-identity endpoint, no Firebase SDK needed. Works for both a
   * brand-new account and a returning one; Firebase tells us which via
   * `isNewUser`, and only a new one needs our backend /auth/register call
   * (a returning one already has a Firestore profile).
   */
  async signInWithGoogle(googleIdToken: string): Promise<SignInResult> {
    const fb = await fbRequest("signInWithIdp", {
      requestUri: typeof window !== "undefined" ? window.location.origin : ENV.SITE_URL,
      postBody: `id_token=${encodeURIComponent(googleIdToken)}&providerId=google.com`,
      returnIdpCredential: true,
    });

    if (fb.mfaPendingCredential) {
      const info = (fb.mfaInfo || [])[0];
      return {
        nativeMfaRequired: true,
        mfaPendingCredential: fb.mfaPendingCredential,
        mfaEnrollmentId: info?.mfaEnrollmentId ?? "",
      };
    }

    let user: SkezzodUser;
    if (fb.isNewUser) {
      const res = await fetch(`${API}/api/v1/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${fb.idToken}` },
        body: JSON.stringify({ display_name: fb.displayName || fb.email || "NeriNest User", plan: "free" }),
      });
      if (res.ok) {
        const d = await res.json();
        user = {
          id: d.id,
          name: d.name,
          email: d.email,
          plan: d.plan ?? "free",
          guardScore: d.guard_score ?? 50,
          joinedAt: d.joined_at ?? new Date().toISOString(),
          totpEnabled: Boolean(d.totp_enabled),
          autoProtectMessages: Boolean(d.auto_protect_messages),
          autoProtectMedia: Boolean(d.auto_protect_media),
        };
      } else {
        user = await authService.getProfile(fb.idToken as string);
      }
    } else {
      user = await authService.getProfile(fb.idToken as string);
    }

    return {
      token: fb.idToken as string,
      refreshToken: fb.refreshToken as string | undefined,
      expiresIn: Number(fb.expiresIn) || 3600,
      user,
    };
  },

  /** Step 2 after signIn()/signInWithGoogle() returned nativeMfaRequired —
   *  the 6-digit code from the account's authenticator app. On success,
   *  fetches the profile and returns a normal SessionResult, same as a
   *  non-MFA sign-in. */
  async completeMfaSignIn(
    mfaPendingCredential: string,
    mfaEnrollmentId: string,
    code: string,
  ): Promise<SessionResult> {
    const data = await fbRequestV2("mfaSignIn:finalize", {
      mfaPendingCredential,
      ...(mfaEnrollmentId ? { mfaEnrollmentId } : {}),
      totpVerificationInfo: { verificationCode: code.trim() },
    });
    const user = await authService.getProfile(data.idToken as string);
    return {
      token: data.idToken as string,
      refreshToken: data.refreshToken as string | undefined,
      expiresIn: Number(data.expiresIn) || 3600,
      user,
    };
  },

  async getProfile(token: string): Promise<SkezzodUser> {
    const res = await fetch(`${API}/api/v1/auth/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401 || res.status === 403) throw new Error("Session expired. Please sign in again.");
    if (!res.ok) throw new Error("Our servers are busy right now. Please try again in a moment.");
    const d = await res.json();
    return {
      id: d.id,
      name: d.name,
      email: d.email,
      plan: d.plan ?? "free",
      guardScore: d.guard_score ?? 50,
      joinedAt: d.joined_at ?? new Date().toISOString(),
      totpEnabled: Boolean(d.totp_enabled),
      autoProtectMessages: Boolean(d.auto_protect_messages),
      autoProtectMedia: Boolean(d.auto_protect_media),
    };
  },

  /** Auto-protect toggles (account page) — PATCH only the fields that
   *  changed; the API echoes back the full updated profile. */
  async updateProfile(
    token: string,
    patch: { auto_protect_messages?: boolean; auto_protect_media?: boolean },
  ): Promise<SkezzodUser> {
    const res = await fetch(`${API}/api/v1/auth/profile`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(patch),
    });
    if (res.status === 401 || res.status === 403) throw new Error("Session expired. Please sign in again.");
    if (!res.ok) throw new Error("Could not save that setting. Please try again.");
    const d = await res.json();
    return {
      id: d.id,
      name: d.name,
      email: d.email,
      plan: d.plan ?? "free",
      guardScore: d.guard_score ?? 50,
      joinedAt: d.joined_at ?? new Date().toISOString(),
      totpEnabled: Boolean(d.totp_enabled),
      autoProtectMessages: Boolean(d.auto_protect_messages),
      autoProtectMedia: Boolean(d.auto_protect_media),
    };
  },

  async sendPasswordReset(email: string) {
    await fbRequest("sendOobCode", { requestType: "PASSWORD_RESET", email });
  },

  /**
   * Change the signed-in user's password directly (Account settings),
   * distinct from sendPasswordReset's email-a-link flow used when signed
   * out. Re-authenticates with the current password first — Identity
   * Toolkit requires a *fresh* idToken to accept a password change, and
   * this also doubles as verifying the current password is right before
   * changing it. Returns the new session (old refresh tokens are
   * invalidated by a password change); caller must saveSession() it.
   */
  async changePassword(email: string, currentPassword: string, newPassword: string) {
    const reauth = await fbRequest("signInWithPassword", { email, password: currentPassword });
    const updated = await fbRequest("update", { idToken: reauth.idToken, password: newPassword });
    return {
      token: updated.idToken as string,
      refreshToken: updated.refreshToken as string | undefined,
      expiresIn: Number(updated.expiresIn) || 3600,
    };
  },

  /**
   * Starts an email change (Account settings). Firebase's
   * VERIFY_AND_CHANGE_EMAIL flow emails a confirmation link to the NEW
   * address — the email on the account doesn't actually change until
   * that link is clicked, so this never silently locks someone out of
   * their own account with a typo'd address.
   */
  async requestEmailChange(idToken: string, newEmail: string) {
    await fbRequest("sendOobCode", { requestType: "VERIFY_AND_CHANGE_EMAIL", idToken, newEmail });
  },

  async signOut() {
    await storage.clearSession();
  },
};
