"use client";

/**
 * Operations Center — admin sign-in via Firebase's NATIVE multi-factor
 * authentication (TOTP), not the app's own customer-facing 2FA (see
 * twofa.ts) — these are two different mechanisms, deliberately. The
 * backend's require_ops_admin() (app/ops/auth.py) checks the Firebase ID
 * token's own `sign_in_second_factor` claim, which Firebase only sets
 * when sign-in actually completed through its native MFA APIs — the
 * app's table-based customer 2FA never sets that claim, however strong
 * it is otherwise, so it can't satisfy the Ops Center's gate.
 *
 * Requires the Firebase project to have the "Identity Platform" upgrade
 * turned on (Firebase console → Authentication → Settings) — a one-time,
 * console-only setting this code cannot flip itself (not reachable from
 * this sandbox). Confirmed before building this: the upgrade itself is
 * free, and TOTP MFA specifically isn't billed per-use (only phone/SMS
 * MFA is, per-message) — NeriNest's existing email/Google sign-in stays
 * on the same free Tier 1 allowance it's already on. So turning this on
 * adds no new recurring cost; it's a one-time console action, not a
 * spending decision.
 *
 * Kept entirely separate from lib/auth.ts and lib/storage.ts — an ops
 * admin's session here never touches the customer session's storage
 * keys, so signing into the Ops Center can never interfere with (or be
 * confused with) a person's regular NeriNest session in the same browser.
 */
import { ENV } from "./env";

const IDTOOLKIT_V1 = "https://identitytoolkit.googleapis.com/v1/accounts";
const IDTOOLKIT_V2 = "https://identitytoolkit.googleapis.com/v2/accounts";

const KEYS = {
  token: "nh.ops.authToken",
  refreshToken: "nh.ops.refreshToken",
  tokenExpiry: "nh.ops.tokenExpiry",
} as const;

function apiKey(): string {
  const key = ENV.FIREBASE_API_KEY;
  if (!key) throw new Error("App not configured. Please contact support.");
  return key;
}

function friendlyError(msg: string): string {
  if (msg.includes("INVALID_LOGIN_CREDENTIALS") || msg.includes("INVALID_PASSWORD") || msg.includes("EMAIL_NOT_FOUND")) {
    return "Incorrect email or password.";
  }
  if (msg.includes("INVALID_CODE") || msg.toLowerCase().includes("invalid-verification-code")) {
    return "That code didn't work. Please try again.";
  }
  if (msg.includes("TOO_MANY_ATTEMPTS")) return "Too many attempts. Please try again later.";
  if (msg.includes("SESSION_EXPIRED") || msg.includes("INVALID_SESSION_INFO")) {
    return "That enrollment session expired. Please start again.";
  }
  return "Something went wrong. Please try again.";
}

async function post(url: string, body: object) {
  const res = await fetch(`${url}?key=${apiKey()}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (data.error) throw new Error(friendlyError(data.error.message ?? ""));
  return data;
}

// ── Ops session storage (separate namespace from the customer app's) ───
function get(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function set(key: string, value: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* private-mode / quota — session just won't persist across reloads */
  }
}

function saveOpsSession(idToken: string, refreshToken: string | undefined, expiresInSec: number | string) {
  set(KEYS.token, idToken);
  if (refreshToken) set(KEYS.refreshToken, refreshToken);
  set(KEYS.tokenExpiry, String(Date.now() + (Number(expiresInSec) || 3600) * 1000));
}

export function opsSignOut() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEYS.token);
    window.localStorage.removeItem(KEYS.refreshToken);
    window.localStorage.removeItem(KEYS.tokenExpiry);
  } catch {
    /* ignore */
  }
}

/** The signed-in ops admin's current ID token, renewed first if about to
 *  expire. Null = not signed in to the Ops Center. */
export async function getOpsToken(): Promise<string | null> {
  const token = get(KEYS.token);
  if (!token) return null;
  const expiry = Number(get(KEYS.tokenExpiry) ?? 0);
  if (expiry && Date.now() < expiry - 60_000) return token;

  const refresh = get(KEYS.refreshToken);
  if (!refresh) return token;
  try {
    const res = await fetch(`https://securetoken.googleapis.com/v1/token?key=${apiKey()}`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(refresh)}`,
    });
    if (!res.ok) return res.status >= 500 ? token : null;
    const d = await res.json();
    saveOpsSession(d.id_token, d.refresh_token, d.expires_in);
    return d.id_token as string;
  } catch {
    return token;
  }
}

export type OpsSignInResult =
  | { mfaRequired: false }
  | { mfaRequired: true; mfaPendingCredential: string; mfaEnrollmentId: string };

/** Step 1 of ops sign-in: email + password. Every ops admin is expected to
 *  have TOTP enrolled (see startTotpEnrollment/finalizeTotpEnrollment
 *  below), so a real admin sign-in should always come back mfaRequired.
 *  If it doesn't, the account hasn't completed enrollment yet — the
 *  caller should send them to enroll rather than treat this as a working
 *  Ops Center session (the backend will reject the token regardless,
 *  since it never completed a second factor). */
export async function opsSignIn(email: string, password: string): Promise<OpsSignInResult> {
  const data = await post(`${IDTOOLKIT_V1}:signInWithPassword`, {
    email,
    password,
    returnSecureToken: true,
  });
  if (data.mfaPendingCredential) {
    const info = (data.mfaInfo || [])[0];
    return {
      mfaRequired: true,
      mfaPendingCredential: data.mfaPendingCredential,
      mfaEnrollmentId: info?.mfaEnrollmentId ?? "",
    };
  }
  saveOpsSession(data.idToken, data.refreshToken, data.expiresIn);
  return { mfaRequired: false };
}

/** Step 1 of ops sign-in, alternate path: Google (for admin accounts that
 *  were created via Google sign-in on the main site and never set an Ops
 *  Center password). `googleIdToken` is the JWT Google Identity Services
 *  hands back — see components/GoogleSignInButton.tsx, same component the
 *  customer-facing /signin page uses. Exchanged for Firebase tokens via
 *  Identity Toolkit's generic federated-identity endpoint, mirroring
 *  lib/auth.ts's signInWithGoogle (no Firebase SDK, same reasoning).
 *
 *  Unlike the customer flow, there's no /auth/register call for a brand
 *  new Google account here on purpose: signing in — by any method — never
 *  grants Operations Center access by itself. require_ops_admin() on the
 *  backend checks the ops_admins Firestore list at request time regardless
 *  of how the token was obtained, so a Google sign-in from someone who
 *  isn't on that list just gets a 403 on the next API call, same as a
 *  password sign-in would. */
export async function opsSignInWithGoogle(googleIdToken: string): Promise<OpsSignInResult> {
  const data = await post(`${IDTOOLKIT_V1}:signInWithIdp`, {
    requestUri: typeof window !== "undefined" ? window.location.origin : "https://nerinest.com",
    postBody: `id_token=${encodeURIComponent(googleIdToken)}&providerId=google.com`,
    returnIdpCredential: true,
  });
  if (data.mfaPendingCredential) {
    const info = (data.mfaInfo || [])[0];
    return {
      mfaRequired: true,
      mfaPendingCredential: data.mfaPendingCredential,
      mfaEnrollmentId: info?.mfaEnrollmentId ?? "",
    };
  }
  saveOpsSession(data.idToken, data.refreshToken, data.expiresIn);
  return { mfaRequired: false };
}

/** Step 2: the 6-digit code from the admin's authenticator app. */
export async function opsCompleteMfaSignIn(
  mfaPendingCredential: string,
  mfaEnrollmentId: string,
  code: string,
): Promise<void> {
  const data = await post(`${IDTOOLKIT_V2}/mfaSignIn:finalize`, {
    mfaPendingCredential,
    ...(mfaEnrollmentId ? { mfaEnrollmentId } : {}),
    totpVerificationInfo: { verificationCode: code.trim() },
  });
  saveOpsSession(data.idToken, data.refreshToken, data.expiresIn);
}

// ── One-time TOTP enrollment ─────────────────────────────────────────────
// Runs on whatever NeriNest account is currently signed in normally (its
// customer idToken, from lib/auth.ts's getValidToken) — there's no
// separate "ops" identity to sign into just to enroll a factor. Enrolling
// a second factor is a security upgrade to one's own account and grants
// no Operations Center access by itself; actual access is still gated
// separately by the ops_admins Firestore list the backend checks.

export interface TotpEnrollmentStart {
  sharedSecretKey: string;
  sessionInfo: string;
}

export async function startTotpEnrollment(customerIdToken: string): Promise<TotpEnrollmentStart> {
  const data = await post(`${IDTOOLKIT_V2}/mfaEnrollment:start`, {
    idToken: customerIdToken,
    totpEnrollmentInfo: {},
  });
  return {
    sharedSecretKey: data.totpSessionInfo.sharedSecretKey,
    sessionInfo: data.totpSessionInfo.sessionInfo,
  };
}

export async function finalizeTotpEnrollment(
  customerIdToken: string,
  sessionInfo: string,
  code: string,
  displayName: string,
): Promise<void> {
  await post(`${IDTOOLKIT_V2}/mfaEnrollment:finalize`, {
    idToken: customerIdToken,
    displayName,
    totpVerificationInfo: { sessionInfo, verificationCode: code.trim() },
  });
}

export function otpauthUri(email: string, sharedSecretKey: string): string {
  const label = encodeURIComponent(`NeriNest Ops:${email}`);
  return `otpauth://totp/${label}?secret=${sharedSecretKey}&issuer=${encodeURIComponent("NeriNest Ops")}`;
}
