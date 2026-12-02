/**
 * Nerinest (web) — API Service
 * All calls to the Cloud Run backend go through here.
 * No secrets in this file — the backend owns all keys.
 * Port of skezzod-app's src/services/api.ts.
 */
import { ENV } from "./env";
import { getValidToken } from "./auth";

export type Verdict = "SCAM" | "SUSPICIOUS" | "LEGIT" | "UNKNOWN";
export type InputType = "text" | "url" | "ocr" | "voice";

export interface DecodeRequest {
  content: string;
  input_type?: InputType;
  region_hint?: string;
}

export interface LinkIntel {
  url_found: boolean;
  domain?: string;
  domain_age_days?: number;
  is_blacklisted: boolean;
  has_ssl: boolean;
  is_typosquat: boolean;
  blacklist_engines_triggered: string[];
  risk_score: number;
}

export type ManipulationDimension =
  | "fear_induction"
  | "artificial_urgency"
  | "false_authority"
  | "manufactured_scarcity"
  | "trust_exploitation"
  | "isolation_tactics";

export interface ManipulationScore {
  overall: number;
  fear_induction: number;
  artificial_urgency: number;
  false_authority: number;
  manufactured_scarcity: number;
  trust_exploitation: number;
  isolation_tactics: number;
  dominant_tactic: ManipulationDimension;
  interpretation: string;
}

export interface DecodeResponse {
  verdict: Verdict;
  confidence: number;
  category: string;
  summary: string;
  action: string;
  insight: string;
  flags: string[];
  layers_triggered: string[];
  community_matches: number;
  signal_hash: string;
  pattern_signals: string[];
  link_intel?: LinkIntel;
  manipulation_score?: ManipulationScore;
  recovery_available: boolean;
}

// ── Recovery guide ──────────────────────────────────────────────────────

export interface RecoveryStep {
  step_number: number;
  title: string;
  action: string;
  who_to_contact?: string;
  phone_or_url?: string;
  urgency: string; // "immediate" | "today" | "this_week" | "normal"
}

export interface RecoveryGuide {
  category: string;
  headline: string;
  steps: RecoveryStep[];
  report_to: string[];
  estimated_recovery_time: string;
  key_warning: string;
}

export interface TrendItem {
  category: string;
  count: number;
  pct: number;
}

export interface TrendsResponse {
  week_trends: TrendItem[];
  data_note: string;
}

export interface StatsResponse {
  total_decodes_this_week: number;
  scams_caught_this_week: number;
  accuracy_pct: number;
  community_note: string;
}

// ── Curated threat-intel news (Learn hub) ────────────────────────────────

export interface NewsItem {
  id: string;
  source: string;
  title: string;
  summary: string;
  category: string;
  severity: "low" | "medium" | "high" | "critical";
  url: string;
  published_at?: string | null;
}

export interface NewsResponse {
  items: NewsItem[];
  data_note: string;
}

// ── Watch & Learn video library ──────────────────────────────────────────

export interface VideoEntry {
  id: string;
  source: string;
  source_color: string;
  title: string;
  description: string;
  duration: string | null;
  category: string;
  kind: "video" | "briefing" | "resource";
  is_new: boolean;
  url: string;
}

// ── Spot the Scam quiz ────────────────────────────────────────────────────

export interface QuizMessage {
  id: string;
  difficulty: number;
  type: "SMS" | "EMAIL";
  is_scam: boolean;
  content: string;
  sender: string;
  explanation: string;
  flags: string[];
  category: string;
  auto_generated: boolean;
}

// ── Scam Playbook ─────────────────────────────────────────────────────────

export interface PlaybookEntry {
  id: string;
  name: string;
  category: string;
  icon: string;
  severity: "critical" | "high" | "medium";
  victims_2026: string;
  avg_loss: string;
  hook: string;
  how_it_starts: string;
  psychological_hook: string;
  red_flags: string[];
  what_to_do: string;
  variants: string[];
  auto_generated: boolean;
}

// ── Photo/video deepfake check ──────────────────────────────────────────

export type MediaType = "image" | "video";
export type MediaVerdict = "LIKELY_ALTERED" | "LIKELY_AUTHENTIC" | "INCONCLUSIVE";

export interface DecodeMediaRequest {
  media_type: MediaType;
  /**
   * A stable reference to the media being checked — never raw file bytes.
   * The server (skezzod-api's DecodeMediaRequest, app/core/models.py) hashes
   * (media_type, media_ref) into a deterministic-but-varied placeholder
   * verdict, so this just needs to be a stable client-generated content hash
   * (8–4096 chars). We compute a SHA-256 hex digest of the file in the
   * browser via the Web Crypto API and send that — the file itself never
   * leaves the device.
   */
  media_ref: string;
}

export interface DecodeMediaResponse {
  verdict: MediaVerdict;
  confidence_pct: number;
  flagged_artifacts: string[];
  model_version: string;
  disclaimer: string;
}

// ── Phone number lookup ──────────────────────────────────────────────────

export type PhoneRiskLevel = "high" | "medium" | "low" | "unknown";

export interface LookupPhoneResponse {
  phone_number: string;
  risk_level: PhoneRiskLevel;
  report_count_30d: number;
  common_label: string | null;
  model_version: string;
}

// ── Family code word ──────────────────────────────────────────────────────

export interface CodewordSetResponse {
  set: true;
  updated_at: string;
}

export interface CodewordStatusResponse {
  is_set: boolean;
  updated_at: string | null;
}

export type CodewordCheckResult = "pass" | "fail";

export interface CodewordVerifyLogResponse {
  logged: true;
  id: string;
  at: string;
}

// ── Learn hub — daily inoculation lesson ──────────────────────────────────

export interface PsychologicalMechanism {
  tactic: string;
  explanation: string;
}

export interface QuizOption {
  id: string;
  text: string;
  correct: boolean;
  explanation: string;
}

export interface InoculationLesson {
  date: string;
  threat_category: string;
  threat_title: string;
  threat_urgency: string; // critical | high | medium
  report_count_this_week: number;
  forewarning: string;
  why_effective: string;
  example_message: string;
  example_red_flags: string[];
  psychological_mechanisms: PsychologicalMechanism[];
  immunity_rule: string;
  immunity_steps: string[];
  quiz_question: string;
  quiz_options: QuizOption[];
  guard_score_reward: number;
}

// ── Protection summary ────────────────────────────────────────────────────

export interface ProtectionSummaryResponse {
  dark_web: {
    exposures_found: number;
    monitored_emails: number;
    monitored_phones: number;
    last_checked: string | null;
  };
  credit: { available: false };
  insurance: { available: false };
  financial_accounts: { available: false };
}

// ── Breach check (powers the dark-web monitoring card above) ──────────────

export interface BreachRecord {
  name: string;
  breach_date: string;
  data_types: string[];
  is_sensitive: boolean;
  is_verified: boolean;
}

export interface BreachCheckResponse {
  breached: boolean;
  breach_count: number;
  breaches: BreachRecord[];
  scam_risk_increase: string;
  recommended_actions: string[];
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function friendlyMessage(status: number): string {
  if (status === 401 || status === 403) return "Please sign in again to continue.";
  if (status === 429) return "You've reached today's limit. Try again tomorrow or upgrade your plan.";
  if (status === 422 || status === 400) return "We couldn't read that. Please check it and try again.";
  if (status >= 500) return "Our servers are busy right now. Please try again in a moment.";
  return "Something went wrong. Please try again.";
}

class NerinestAPI {
  private baseUrl: string;
  private timeout = 30_000;

  constructor() {
    this.baseUrl = ENV.API_URL.replace(/\/$/, "");
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeout);

    try {
      const token = await getValidToken().catch(() => null);
      const res = await fetch(`${this.baseUrl}${path}`, {
        ...options,
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...options.headers,
        },
      });

      if (!res.ok) {
        if (ENV.IS_DEV) console.warn(`API ${res.status} ${path}`);
        throw new ApiError(res.status, friendlyMessage(res.status));
      }

      if (res.status === 204) return undefined as T;
      return (await res.json()) as T;
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw new Error("Request timed out. Please try again.");
      }
      if (err instanceof ApiError) throw err;
      if (err instanceof TypeError) {
        throw new Error("No internet connection. Please check your connection and try again.");
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  async decode(req: DecodeRequest): Promise<DecodeResponse> {
    return this.request<DecodeResponse>("/api/v1/decode", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  async deleteAccount(): Promise<void> {
    await this.request<void>("/api/v1/auth/account", { method: "DELETE" });
  }

  async getHealth(): Promise<{ status: string }> {
    return this.request("/api/v1/health");
  }

  async getTrends(): Promise<TrendsResponse> {
    return this.request("/api/v1/intel/trends");
  }

  async getStats(): Promise<StatsResponse> {
    return this.request("/api/v1/intel/stats");
  }

  async getRecoveryGuide(category: string): Promise<RecoveryGuide> {
    return this.request(`/api/v1/recovery/${encodeURIComponent(category)}`);
  }

  async getNews(category?: string, limit = 20): Promise<NewsResponse> {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    params.set("limit", String(limit));
    return this.request(`/api/v1/intel/news?${params.toString()}`);
  }

  /** Photo/video "is this altered?" check — beta, see DecodeMediaResponse.disclaimer. */
  async decodeMedia(req: DecodeMediaRequest): Promise<DecodeMediaResponse> {
    return this.request<DecodeMediaResponse>("/api/v1/decode/media", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  /** Caller-ID style risk lookup for a phone number. */
  async lookupPhone(phoneNumber: string): Promise<LookupPhoneResponse> {
    return this.request<LookupPhoneResponse>("/api/v1/lookup/phone", {
      method: "POST",
      body: JSON.stringify({ phone_number: phoneNumber }),
    });
  }

  /** Sets (or replaces) the family's shared verification code word. */
  async setFamilyCodeword(codeword: string): Promise<CodewordSetResponse> {
    return this.request<CodewordSetResponse>("/api/v1/family/codeword", {
      method: "POST",
      body: JSON.stringify({ codeword }),
    });
  }

  async getFamilyCodewordStatus(): Promise<CodewordStatusResponse> {
    return this.request<CodewordStatusResponse>("/api/v1/family/codeword/status");
  }

  /** Logs the outcome of a "did the caller know the code word?" check. */
  async logCodewordVerify(result: CodewordCheckResult, context?: string): Promise<CodewordVerifyLogResponse> {
    return this.request<CodewordVerifyLogResponse>("/api/v1/family/codeword/verify-log", {
      method: "POST",
      body: JSON.stringify({ result, ...(context ? { context } : {}) }),
    });
  }

  /** Today's Learn Hub inoculation lesson — public, no auth required. */
  async getDailyLesson(): Promise<InoculationLesson> {
    return this.request("/api/v1/learn/daily");
  }

  /** Curated video library (Watch & Learn) — public, no auth required. */
  async getVideos(category?: string): Promise<VideoEntry[]> {
    const params = new URLSearchParams();
    if (category && category !== "All") params.set("category", category);
    const qs = params.toString();
    return this.request(`/api/v1/learn/videos${qs ? `?${qs}` : ""}`);
  }

  /** Spot the Scam quiz bank — hand-authored baseline + weekly-generated
   *  scam examples. Public, no auth required. */
  async getQuiz(): Promise<QuizMessage[]> {
    return this.request("/api/v1/learn/quiz");
  }

  /** Scam Playbook — hand-authored baseline + entries auto-drafted for
   *  newly-emerging categories. Public, no auth required. */
  async getPlaybook(category?: string): Promise<PlaybookEntry[]> {
    const params = new URLSearchParams();
    if (category && category !== "All") params.set("category", category);
    const qs = params.toString();
    return this.request(`/api/v1/learn/playbook${qs ? `?${qs}` : ""}`);
  }

  /** Dark-web exposure + the not-yet-available protection categories (see
   *  /protection page — those render fixed "coming soon" cards and never
   *  fabricate a score or figure for them). */
  async getProtectionSummary(): Promise<ProtectionSummaryResponse> {
    return this.request<ProtectionSummaryResponse>("/api/v1/protection/summary");
  }

  /** k-anonymity: only a SHA-1 hash of the email is ever sent, never the
   *  email itself — see src/app/protection/page.tsx for where it's hashed. */
  async checkEmailBreach(emailHash: string): Promise<BreachCheckResponse> {
    return this.request<BreachCheckResponse>("/api/v1/breach/check", {
      method: "POST",
      body: JSON.stringify({ email_hash: emailHash }),
    });
  }
}

export const api = new NerinestAPI();
