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

// ── Intelligence Source Library (Milestone 2.8) ──────────────────────────

export interface SourceItem {
  id: string;
  label: string;
  description: string;
  homepage_url: string;
  update_method: string;
  country: string; // ISO 3166-1 alpha-2 (Milestone 2.11: international sources)
}

export interface SourcesResponse {
  sources: SourceItem[];
  data_note: string;
}

// ── Intelligence engine status (Milestone 2.9) ───────────────────────────

export interface SourceEngineStatus {
  id: string;
  label: string;
  fetched: number;
  relevant: number;
  new: number;
  errored: boolean;
}

export interface EngineStatusResponse {
  has_run: boolean;
  last_run_at?: string | null;
  total_new_last_run: number;
  sources: SourceEngineStatus[];
  data_note: string;
}

// ── Scam Radar (Milestone 2.10) ──────────────────────────────────────────

export interface RadarResponse {
  personalized: boolean;
  top_categories: string[];
  items: NewsItem[];
  data_note: string;
}

// ── Scam Campaign Tracker (Milestone 2.12) ───────────────────────────────

export interface Campaign {
  category: string;
  label: string;
  item_count: number;
  severity: string;
  window_start?: string | null;
  window_end?: string | null;
  items: NewsItem[];
}

export interface CampaignsResponse {
  campaigns: Campaign[];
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

// ── Password exposure check (item F) ──────────────────────────────────────
// Genuine HIBP k-anonymity: we hash the password here in the browser and
// send only the full SHA-1 digest to our own backend, which forwards just
// the first 5 characters on to HIBP. Nothing is ever persisted, by either
// side — see app/core/breach.py's check_password_exposure docstring.

export interface PasswordExposureCheckResponse {
  exposed: boolean;
  exposure_count: number;
  recommended_actions: string[];
}

// ── Digital vault (v3.4) ───────────────────────────────────────────────────

export type VaultCategory = "password" | "identity" | "financial" | "note" | "emergency" | "recovery";

export interface VaultItemSummary {
  id: string;
  category: VaultCategory;
  label: string;
  updated_at: string;
}

export interface VaultItemDetail extends VaultItemSummary {
  value: string;
}

export interface VaultItemListResponse {
  items: VaultItemSummary[];
}

export interface VaultItemWriteResponse {
  id: string;
  updated_at: string;
}

// ── Trusted family circle + emergency vault access (v3.4) ─────────────────

export interface CircleMember {
  uid: string;
  name: string;
  connected_at: string;
}

export interface CircleInviteCreateResponse {
  code: string;
  expires_at: string;
}

export interface CircleInviteAcceptResponse {
  connected: boolean;
  member: CircleMember | null;
}

export interface CircleMemberListResponse {
  members: CircleMember[];
  pending_invite_code: string | null;
  pending_invite_expires_at: string | null;
}

export type VaultAccessStatus = "pending" | "approved" | "denied" | "expired";

export interface VaultAccessRequestItem {
  id: string;
  requester_uid: string;
  requester_name: string;
  owner_uid: string;
  status: VaultAccessStatus;
  reason: string | null;
  created_at: string;
  decided_at: string | null;
  expires_at: string;
}

export interface VaultAccessRequestListResponse {
  requests: VaultAccessRequestItem[];
}

export type SecondOpinionStatus = "pending" | "answered" | "declined";
export type SecondOpinionValue = "agree" | "disagree" | "not_sure";

export interface SecondOpinionCheckSnapshot {
  kind: HistoryKind;
  verdict: string;
  summary: string;
  created_at: string;
}

export interface SecondOpinionRequestItem {
  id: string;
  requester_uid: string;
  requester_name: string;
  responder_uid: string;
  responder_name: string;
  check: SecondOpinionCheckSnapshot;
  note: string | null;
  status: SecondOpinionStatus;
  opinion: SecondOpinionValue | null;
  opinion_note: string | null;
  created_at: string;
  answered_at: string | null;
}

export interface SecondOpinionRequestListResponse {
  requests: SecondOpinionRequestItem[];
}

export type FamilyPlanLinkKind = "internal_route" | "external_url";

export interface FamilySafetyPlanItem {
  item_id: string;
  instruction: string;
  why: string | null;
}

export interface FamilySafetyPlanResource {
  label: string;
  kind: FamilyPlanLinkKind;
  target: string;
}

export interface FamilySafetyPlanResponse {
  title: string;
  summary: string;
  checklist: FamilySafetyPlanItem[];
  resources: FamilySafetyPlanResource[];
  disclaimer: string;
}

export type CheckinStatus = "pending" | "responded";
export type CheckinResponseValue = "im_ok" | "need_help";

export interface CheckinRequestItem {
  id: string;
  requester_uid: string;
  requester_name: string;
  responder_uid: string;
  responder_name: string;
  note: string | null;
  status: CheckinStatus;
  response: CheckinResponseValue | null;
  response_note: string | null;
  created_at: string;
  responded_at: string | null;
}

export interface CheckinRequestListResponse {
  requests: CheckinRequestItem[];
}

// ── Check history (v3.4) ───────────────────────────────────────────────────

export type HistoryKind = "message" | "media" | "phone";

export interface HistoryItem {
  id: string;
  kind: HistoryKind;
  verdict: string;
  summary: string;
  created_at: string;
  category?: string | null;
}

export interface HistoryListResponse {
  items: HistoryItem[];
}

export interface HistoryLogResponse {
  id: string;
  created_at: string;
}

export interface HistoryClearResponse {
  cleared: number;
}

// ── Safety toolkit preferences (v3.4) ──────────────────────────────────────

export type ToolkitLanguage = "en" | "es" | "fr";

export interface ToolkitPreferences {
  easy_read: boolean;
  language: ToolkitLanguage;
  alert_categories: string[];
  safety_checklist: Record<string, boolean>;
  family_phrase_ack: boolean;
  shares_learning_progress: boolean;
}

export interface ToolkitPreferencesUpdate {
  easy_read?: boolean;
  language?: ToolkitLanguage;
  alert_categories?: string[];
  safety_checklist?: Record<string, boolean>;
  family_phrase_ack?: boolean;
  shares_learning_progress?: boolean;
}

// ── Family learning challenge (Milestone 2.7) ──────────────────────────────

export interface FamilyChallengeMemberStatus {
  uid: string;
  name: string;
  learning_streak_days: number;
  completed_today: boolean;
  is_you: boolean;
}

export interface FamilyChallengeResponse {
  you: FamilyChallengeMemberStatus;
  members: FamilyChallengeMemberStatus[];
  disclaimer: string;
}

export type LearnLessonType = "daily" | "quiz" | "playbook" | "video";

export interface LearnProgressResponse {
  guard_score_delta: number;
  new_guard_score: number;
  streak_days: number;
  message: string;
}

// ── My learning journey (Milestone 3.5) ─────────────────────────────────

export interface LearningJourneyEvent {
  lesson_type: string;
  lesson_id: string | null;
  guard_score_delta: number;
  date: string;
}

export interface LearningJourneyResponse {
  guard_score: number;
  streak_days: number;
  days_active_this_month: number;
  completions_this_month: number;
  recent_events: LearningJourneyEvent[];
  disclaimer: string;
}

// ── Scam alert feed (Personalized threat alerts) ───────────────────────────

export interface AlertItem {
  alert_id: string;
  title: string;
  body: string;
  category: string;
  region: string | null;
  report_count: number;
  created_at: string;
  severity: "low" | "medium" | "high" | "critical";
  source?: string | null;
  source_url?: string | null;
}

export interface AlertFeedResponse {
  alerts: AlertItem[];
  total: number;
  generated_at: string;
}

// ── Advanced Check Center (v3.5) ───────────────────────────────────────────
// One shared result envelope, four specialized request shapes — mirrors
// app/checkers/ on the backend. See CheckerResultCard for rendering.

// ── NeriNest Safety Assist ───────────────────────────────────────────────
// Deliberately the opposite of RecoveryGuide above: fully static, scripted
// guidance for the moment something urgent is happening, not the aftermath.
// Public — no account required (see api.ts request() below: no auth header
// is forced, and the backend's PUBLIC_PREFIXES allows this path with none).

export type SafetyAssistLinkKind = "internal_route" | "external_url" | "phone";

export interface SafetyAssistLink {
  label: string;
  kind: SafetyAssistLinkKind;
  target: string;
}

export interface SafetyAssistStep {
  step_number: number;
  instruction: string;
  why?: string | null;
}

export interface SafetyAssistScenarioSummary {
  scenario_id: string;
  title: string;
  situation: string;
}

export interface SafetyAssistScenario extends SafetyAssistScenarioSummary {
  steps: SafetyAssistStep[];
  related: SafetyAssistLink[];
  disclaimer: string;
}

// ── NeriNest Verify ──────────────────────────────────────────────────────
// Opposite of a checker on purpose: never a NeriNest-authored verdict, just
// a checklist of actions the person takes themselves, pointing at real
// official resources. Ordinary signed-in toolkit route (no "free, no
// registration barrier" requirement here — that's specific to Safety
// Assist, item 4) — request() attaches the auth header same as any other
// authenticated call.

export type VerifyLinkKind = "internal_route" | "external_url";

export interface VerifyResource {
  label: string;
  kind: VerifyLinkKind;
  target: string;
}

export interface VerifyChecklistItem {
  step_number: number;
  instruction: string;
  why?: string | null;
}

export interface VerifyGuideSummary {
  guide_id: string;
  title: string;
  situation: string;
}

export interface VerifyGuide extends VerifyGuideSummary {
  checklist: VerifyChecklistItem[];
  resources: VerifyResource[];
  disclaimer: string;
}

// ── Learning Tracks (Milestone 3.4) ──────────────────────────────────────

export interface LearningTrackSummary {
  track_id: string;
  title: string;
  tagline: string;
  icon: string;
  lesson_count: number;
}

export interface LearningTrackLesson {
  id: string;
  title: string;
  summary: string;
  body: string[];
  key_takeaways: string[];
  estimated_minutes: number;
}

export interface LearningTrack extends LearningTrackSummary {
  lessons: LearningTrackLesson[];
}

// ── NeriNest Guide (v3.5, item 2) ────────────────────────────────────────
// The one genuinely conversational feature in the app. Stateless on the
// backend — the client resends the whole thread each turn (GuideMessage[])
// — so there's no server-side transcript to manage here beyond local
// component state. context_ref is a pointer the backend resolves itself
// (ownership-checked for anything user-specific); never send raw content
// through it.

export type GuideRole = "user" | "assistant";

export interface GuideMessage {
  role: GuideRole;
  content: string;
}

export type GuideContextKind =
  | "history_entry"
  | "recovery_category"
  | "verify_guide"
  | "safety_assist_scenario";

export interface GuideContextRef {
  kind: GuideContextKind;
  ref_id: string;
}

// Reuses VerifyLinkKind's exact shape so suggested_actions render with the
// same resource-pill component already built for Verify.
export type GuideActionKind = VerifyLinkKind;

export interface GuideSuggestedAction {
  label: string;
  kind: GuideActionKind;
  target: string;
}

export interface GuideChatResponse {
  reply: string;
  suggested_actions: GuideSuggestedAction[];
  disclaimer: string;
}

// ── NeriNest Privacy Receipt (v3.6, item 3, Milestone 1.8) ───────────────
// Static, codebase-grounded data-practices content built from the
// Milestone 1.5 audit. Public — no sign-in required, same as a privacy
// policy — so the page that calls this never redirects to /signin.

export interface PrivacyReceiptCategory {
  key: string;
  label: string;
  what_is_submitted: string;
  redaction: string;
  external_services: string[];
  retention: string;
  deletion: string;
}

export interface PrivacyReceiptResponse {
  last_reviewed: string;
  training_data_stance: string;
  account_deletion_note: string;
  categories: PrivacyReceiptCategory[];
  disclaimer: string;
}

// ── Trust Center (item G, Milestone 1.11) — public, same reasoning as
// Privacy Receipt above.

export interface TrustCenterSection {
  section_id: string;
  title: string;
  body: string;
  related_internal_route?: string | null;
}

export interface TrustCenterResponse {
  sections: TrustCenterSection[];
  disclaimer: string;
}

export interface RoadmapPhase {
  phase_id: string;
  name: string;
  status: "in_progress" | "planned";
  items: string[];
}

export interface RoadmapResponse {
  phases: RoadmapPhase[];
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface GlossaryResponse {
  terms: GlossaryTerm[];
  disclaimer: string;
}

export interface ServiceStatusItem {
  name: string;
  status: string;
  note: string;
}

export interface ServiceStatusResponse {
  items: ServiceStatusItem[];
  last_reviewed: string;
  disclaimer: string;
}

// ── NeriNest Reporting & Contacts directory (Phase 2, Milestone 2.1) ─────
// Consolidates three near-duplicate mockup pages (Official reporting
// center, Official contact directory, Human assistance directory) into one
// real, fact-checked directory. Every phone/URL was verified against the
// organization's own site — see app/reporting_directory/content.py.

export type ReportingDirectoryCategory =
  | "federal_reporting"
  | "government_impersonation"
  | "elder_and_extra_help"
  | "protect_your_credit"
  | "state_and_local"
  | "your_financial_institution";

export interface ReportingContact {
  contact_id: string;
  name: string;
  description: string;
  phone?: string | null;
  phone_hours?: string | null;
  tty?: string | null;
  url?: string | null;
  url_label?: string | null;
  note?: string | null;
}

export interface ReportingDirectoryCategorySummary {
  category: ReportingDirectoryCategory;
  title: string;
  description: string;
  contacts: ReportingContact[];
}

export interface ReportingDirectoryResponse {
  categories: ReportingDirectoryCategorySummary[];
  disclaimer: string;
}

// ── Community Reporting (item 6) ────────────────────────────────────────
// Public activation, 2026-12-22: every submission goes through a
// pre-publish human review queue (Operations Center workspace 9, see
// app/ops/moderation.py) — nothing here is shown anywhere until a
// moderator approves it. See app/api/v1/routes/community_reports.py.

export interface CommunityReportSubmitResponse {
  report_id: string;
  status: string;
  message: string;
}

export interface CommunityReportPublicView {
  report_id: string;
  category: string;
  redacted_description: string;
  matched_signals: string[];
  corroboration_count: number;
  published_at: string;
}

// ── Incident timeline & evidence (Phase 2, Milestone 2.2) ─────────────────
// A person's own, editable record of one scam/fraud episode — distinct
// from check history (what was checked) and from the AI-generated recovery
// guides (general advice for a category). Foundation for Milestone 2.3's
// recovery checklist/progress and incident report export.

export type IncidentStatus = "active" | "resolved" | "archived";

export type IncidentTimelineEventKind =
  | "first_contact"
  | "suspicious_noticed"
  | "info_shared"
  | "money_sent"
  | "account_compromised"
  | "discovered_scam"
  | "reported"
  | "account_secured"
  | "follow_up"
  | "other";

export type IncidentEvidenceKind = "note" | "screenshot" | "document" | "link" | "other";

export interface IncidentSummary {
  id: string;
  category: string;
  title: string;
  status: IncidentStatus;
  created_at: string;
  updated_at: string;
  event_count: number;
  evidence_count: number;
}

export interface IncidentDetail {
  id: string;
  category: string;
  title: string;
  status: IncidentStatus;
  summary?: string | null;
  created_at: string;
  updated_at: string;
}

export interface IncidentListResponse {
  incidents: IncidentSummary[];
}

export interface IncidentWriteResponse {
  id: string;
  created_at: string;
  updated_at: string;
}

export interface IncidentTimelineEvent {
  id: string;
  incident_id: string;
  occurred_at: string;
  kind: IncidentTimelineEventKind;
  title: string;
  description?: string | null;
  created_at: string;
}

export interface IncidentTimelineListResponse {
  events: IncidentTimelineEvent[];
}

export interface IncidentEvidenceItem {
  id: string;
  incident_id: string;
  kind: IncidentEvidenceKind;
  title: string;
  description?: string | null;
  external_url?: string | null;
  filename?: string | null;
  has_attachment: boolean;
  created_at: string;
}

export interface IncidentEvidenceDetail extends IncidentEvidenceItem {
  content_base64?: string | null;
}

export interface IncidentEvidenceListResponse {
  evidence: IncidentEvidenceItem[];
}

// ── Recovery checklist & progress + incident report export (Milestone 2.3) ─

export interface IncidentChecklistItem {
  step_number: number;
  title: string;
  action: string;
  who_to_contact?: string | null;
  phone_or_url?: string | null;
  urgency: string;
  done: boolean;
}

export interface IncidentChecklistResponse {
  incident_id: string;
  headline: string;
  key_warning: string;
  items: IncidentChecklistItem[];
}

export interface IncidentReportResponse {
  incident_id: string;
  generated_at: string;
  report_text: string;
  disclaimer: string;
}

// ── Scam SOS (Phase 2, Milestone 2.4) ─────────────────────────────────────
// A single public triage entry point — see app/scam_sos/content.py. Never a
// re-implementation of the features it points to, just wayfinding.

export type ScamSosLinkKind = "internal_route" | "external_url" | "phone";

export interface ScamSosOption {
  option_id: string;
  title: string;
  situation: string;
  urgency: string;
  kind: ScamSosLinkKind;
  target: string;
  target_label: string;
}

export interface ScamSosResponse {
  options: ScamSosOption[];
  disclaimer: string;
}

// ── Device/account security checkups + Passkey readiness (item F) ────────
// Same shape and auth posture as NeriNest Verify above: an ordinary
// signed-in toolkit route, no NeriNest-authored verdict, just a checklist
// of actions the person takes themselves. The one difference: each
// checklist item's item_id is also a key into ToolkitPreferences.
// safety_checklist (see ToolkitContext's update()) so items can be checked
// off and persisted using storage that already exists.

export type CheckupLinkKind = "internal_route" | "external_url";

export interface CheckupResource {
  label: string;
  kind: CheckupLinkKind;
  target: string;
}

export interface CheckupChecklistItem {
  item_id: string;
  instruction: string;
  why?: string | null;
}

export interface CheckupGuideSummary {
  guide_id: string;
  title: string;
  summary: string;
}

export interface CheckupGuide extends CheckupGuideSummary {
  checklist: CheckupChecklistItem[];
  resources: CheckupResource[];
  disclaimer: string;
}

export interface CheckupListResponse {
  guides: CheckupGuideSummary[];
}

// ── Sensitive-information redaction preview (item G) ──────────────────────
// Stateless: nothing submitted here is ever persisted server-side (see the
// backend's app/redaction_preview/engine.py docstring). Purpose-built, not
// a reuse of Community Reporting's narrower pii_screen module.

export interface RedactionFinding {
  kind: string;
  count: number;
}

export interface RedactionPreviewResponse {
  redacted_text: string;
  findings: RedactionFinding[];
  disclaimer: string;
}

export type CheckerRiskLevel = "very_low" | "low" | "moderate" | "high" | "critical";

export interface CheckerEvidenceItem {
  label: string;
  detail: string;
  severity: CheckerRiskLevel;
}

export interface CheckerResult {
  checker_id: string;
  display_name: string;
  risk_level: CheckerRiskLevel;
  risk_score: number;
  headline: string;
  summary: string;
  evidence: CheckerEvidenceItem[];
  recommendations: string[];
  recovery_available: boolean;
  layers_used: string[];
  disclaimer?: string | null;
}

export interface QRCheckRequest {
  decoded_content: string;
  source_context?: string;
}

export interface ShopSafeRequest {
  store_url: string;
  listed_price?: string;
  item_description?: string;
}

export interface BrandImpersonationRequest {
  url_or_domain: string;
  claimed_brand?: string;
}

export interface BeforeYouPayRequest {
  payee_name: string;
  payee_contact?: string;
  payment_method?: string;
  context?: string;
}

export interface AttachmentInspectionRequest {
  filename: string;
  declared_content_type?: string;
  content_base64: string;
}

export interface EmailAuthenticityRequest {
  raw_headers: string;
}

export interface CalendarInviteCheckRequest {
  raw_ics: string;
}

export interface AppSafetyCheckRequest {
  app_name: string;
  developer_name?: string;
  developer_website?: string;
  app_category?: string;
  permissions_requested?: string[];
  apk_filename?: string;
  apk_content_base64?: string;
}

export interface MediaProvenanceRequest {
  filename: string;
  content_base64: string;
}

export interface VoiceDeepfakeCheckRequest {
  filename: string;
  declared_content_type?: string;
  content_base64: string;
}

export interface ReverseImageCheckRequest {
  filename: string;
  declared_content_type?: string;
  content_base64: string;
}

export interface SocialProfileSafetyRequest {
  platform?: string;
  profile_name: string;
  profile_link?: string;
  message_text?: string;
  claims_made?: string[];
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

  async getIntelSources(): Promise<SourcesResponse> {
    return this.request("/api/v1/intel/sources");
  }

  async getIntelEngineStatus(): Promise<EngineStatusResponse> {
    return this.request("/api/v1/intel/engine-status");
  }

  async getScamRadar(limit = 20): Promise<RadarResponse> {
    return this.request(`/api/v1/intel/radar?limit=${limit}`);
  }

  async getScamCampaigns(): Promise<CampaignsResponse> {
    return this.request("/api/v1/intel/campaigns");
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

  // ── Advanced Check Center ────────────────────────────────────────────
  async checkQrGuardian(req: QRCheckRequest): Promise<CheckerResult> {
    return this.request<CheckerResult>("/api/v1/checkers/qr-guardian", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  async checkShopSafe(req: ShopSafeRequest): Promise<CheckerResult> {
    return this.request<CheckerResult>("/api/v1/checkers/shopsafe", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  async checkBrandImpersonation(req: BrandImpersonationRequest): Promise<CheckerResult> {
    return this.request<CheckerResult>("/api/v1/checkers/brand-impersonation", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  async checkBeforeYouPay(req: BeforeYouPayRequest): Promise<CheckerResult> {
    return this.request<CheckerResult>("/api/v1/checkers/before-you-pay", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  async checkAttachment(req: AttachmentInspectionRequest): Promise<CheckerResult> {
    return this.request<CheckerResult>("/api/v1/checkers/attachment-inspector", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  async checkAppSafety(req: AppSafetyCheckRequest): Promise<CheckerResult> {
    return this.request<CheckerResult>("/api/v1/checkers/app-safety", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  async checkEmailAuthenticity(req: EmailAuthenticityRequest): Promise<CheckerResult> {
    return this.request<CheckerResult>("/api/v1/checkers/email-authenticity", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  async checkCalendarInvite(req: CalendarInviteCheckRequest): Promise<CheckerResult> {
    return this.request<CheckerResult>("/api/v1/checkers/calendar-invite", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  async checkMediaProvenance(req: MediaProvenanceRequest): Promise<CheckerResult> {
    return this.request<CheckerResult>("/api/v1/checkers/media-provenance", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  async checkVoiceDeepfake(req: VoiceDeepfakeCheckRequest): Promise<CheckerResult> {
    return this.request<CheckerResult>("/api/v1/checkers/voice-deepfake", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  async checkReverseImage(req: ReverseImageCheckRequest): Promise<CheckerResult> {
    return this.request<CheckerResult>("/api/v1/checkers/reverse-image", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  async checkSocialProfileSafety(req: SocialProfileSafetyRequest): Promise<CheckerResult> {
    return this.request<CheckerResult>("/api/v1/checkers/social-profile-safety", {
      method: "POST",
      body: JSON.stringify(req),
    });
  }

  // ── NeriNest Safety Assist (v3.5) — public, no account required ────────
  async listSafetyAssistScenarios(): Promise<SafetyAssistScenarioSummary[]> {
    const res = await this.request<{ scenarios: SafetyAssistScenarioSummary[] }>(
      "/api/v1/safety-assist/scenarios"
    );
    return res.scenarios;
  }

  async getSafetyAssistScenario(scenarioId: string): Promise<SafetyAssistScenario> {
    return this.request<SafetyAssistScenario>(
      `/api/v1/safety-assist/scenarios/${encodeURIComponent(scenarioId)}`
    );
  }

  // ── NeriNest Verify (v3.5) ──────────────────────────────────────────────
  async listVerifyGuides(): Promise<VerifyGuideSummary[]> {
    const res = await this.request<{ guides: VerifyGuideSummary[] }>("/api/v1/verify/guides");
    return res.guides;
  }

  async getVerifyGuide(guideId: string): Promise<VerifyGuide> {
    return this.request<VerifyGuide>(`/api/v1/verify/guides/${encodeURIComponent(guideId)}`);
  }

  // ── Learning Tracks (Milestone 3.4) — public, no account required ──────
  async listLearningTracks(): Promise<LearningTrackSummary[]> {
    const res = await this.request<{ tracks: LearningTrackSummary[] }>("/api/v1/learn/tracks");
    return res.tracks;
  }

  async getLearningTrack(trackId: string): Promise<LearningTrack> {
    return this.request<LearningTrack>(`/api/v1/learn/tracks/${encodeURIComponent(trackId)}`);
  }

  // ── NeriNest Guide (v3.5) ────────────────────────────────────────────────
  /** Sends the whole conversation-so-far (client-held, stateless backend)
   * plus an optional context pointer. Always signed-in — not in
   * PUBLIC_PREFIXES, same posture as Verify. */
  async sendGuideMessage(messages: GuideMessage[], contextRef?: GuideContextRef): Promise<GuideChatResponse> {
    return this.request<GuideChatResponse>("/api/v1/guide/chat", {
      method: "POST",
      body: JSON.stringify({
        messages,
        ...(contextRef ? { context_ref: contextRef } : {}),
      }),
    });
  }

  // ── NeriNest Privacy Receipt (v3.6, item 3) ─────────────────────────────
  async getPrivacyReceipt(): Promise<PrivacyReceiptResponse> {
    return this.request<PrivacyReceiptResponse>("/api/v1/privacy-receipt");
  }

  // ── Trust Center (v3.6, item G) ─────────────────────────────────────────
  async getTrustCenter(): Promise<TrustCenterResponse> {
    return this.request<TrustCenterResponse>("/api/v1/trust-center");
  }

  // ── Reporting & Contacts directory (v3.7, Phase 2, Milestone 2.1) ───────
  async getReportingDirectory(): Promise<ReportingDirectoryResponse> {
    return this.request<ReportingDirectoryResponse>("/api/v1/reporting-directory");
  }

  // ── Community Reporting (item 6) ────────────────────────────────────────
  async submitCommunityReport(description: string): Promise<CommunityReportSubmitResponse> {
    return this.request<CommunityReportSubmitResponse>("/api/v1/community-reports", {
      method: "POST",
      body: JSON.stringify({ description }),
    });
  }

  /** Public, anonymized, moderator-approved only — no auth required, same
   * as getNews/getTrends. */
  async getPublishedCommunityReports(): Promise<CommunityReportPublicView[]> {
    const res = await this.request<{ items: CommunityReportPublicView[] }>(
      "/api/v1/community-reports/published"
    );
    return res.items;
  }

  // ── Incident timeline & evidence (v3.7, Phase 2, Milestone 2.2) ─────────
  async listIncidents(): Promise<IncidentListResponse> {
    return this.request<IncidentListResponse>("/api/v1/incidents");
  }

  async createIncident(category: string, title: string, summary?: string): Promise<IncidentWriteResponse> {
    return this.request<IncidentWriteResponse>("/api/v1/incidents", {
      method: "POST",
      body: JSON.stringify({ category, title, summary: summary || undefined }),
    });
  }

  async getIncident(id: string): Promise<IncidentDetail> {
    return this.request<IncidentDetail>(`/api/v1/incidents/${encodeURIComponent(id)}`);
  }

  async updateIncident(
    id: string,
    patch: { title?: string; summary?: string; status?: IncidentStatus; category?: string },
  ): Promise<IncidentWriteResponse> {
    return this.request<IncidentWriteResponse>(`/api/v1/incidents/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  }

  async deleteIncident(id: string): Promise<{ deleted: boolean }> {
    return this.request(`/api/v1/incidents/${encodeURIComponent(id)}`, { method: "DELETE" });
  }

  async listIncidentEvents(incidentId: string): Promise<IncidentTimelineListResponse> {
    return this.request<IncidentTimelineListResponse>(`/api/v1/incidents/${encodeURIComponent(incidentId)}/events`);
  }

  async createIncidentEvent(
    incidentId: string,
    body: { occurred_at: string; kind: IncidentTimelineEventKind; title: string; description?: string },
  ): Promise<IncidentTimelineEvent> {
    return this.request<IncidentTimelineEvent>(`/api/v1/incidents/${encodeURIComponent(incidentId)}/events`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  async deleteIncidentEvent(incidentId: string, eventId: string): Promise<{ deleted: boolean }> {
    return this.request(
      `/api/v1/incidents/${encodeURIComponent(incidentId)}/events/${encodeURIComponent(eventId)}`,
      { method: "DELETE" },
    );
  }

  async listIncidentEvidence(incidentId: string): Promise<IncidentEvidenceListResponse> {
    return this.request<IncidentEvidenceListResponse>(`/api/v1/incidents/${encodeURIComponent(incidentId)}/evidence`);
  }

  async createIncidentEvidence(
    incidentId: string,
    body: {
      kind: IncidentEvidenceKind; title: string; description?: string; external_url?: string;
      filename?: string; content_base64?: string;
    },
  ): Promise<IncidentEvidenceItem> {
    return this.request<IncidentEvidenceItem>(`/api/v1/incidents/${encodeURIComponent(incidentId)}/evidence`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  async getIncidentEvidence(incidentId: string, evidenceId: string): Promise<IncidentEvidenceDetail> {
    return this.request<IncidentEvidenceDetail>(
      `/api/v1/incidents/${encodeURIComponent(incidentId)}/evidence/${encodeURIComponent(evidenceId)}`,
    );
  }

  async deleteIncidentEvidence(incidentId: string, evidenceId: string): Promise<{ deleted: boolean }> {
    return this.request(
      `/api/v1/incidents/${encodeURIComponent(incidentId)}/evidence/${encodeURIComponent(evidenceId)}`,
      { method: "DELETE" },
    );
  }

  // ── Recovery checklist & progress + incident report (v3.7, Milestone 2.3) ──
  async getIncidentChecklist(incidentId: string): Promise<IncidentChecklistResponse> {
    return this.request<IncidentChecklistResponse>(`/api/v1/incidents/${encodeURIComponent(incidentId)}/checklist`);
  }

  async toggleIncidentChecklistItem(incidentId: string, stepNumber: number, done: boolean): Promise<IncidentChecklistResponse> {
    return this.request<IncidentChecklistResponse>(`/api/v1/incidents/${encodeURIComponent(incidentId)}/checklist`, {
      method: "PATCH",
      body: JSON.stringify({ step_number: stepNumber, done }),
    });
  }

  async getIncidentReport(incidentId: string): Promise<IncidentReportResponse> {
    return this.request<IncidentReportResponse>(`/api/v1/incidents/${encodeURIComponent(incidentId)}/report`);
  }

  // ── Scam SOS (v3.7, Milestone 2.4) ────────────────────────────────────────
  async getScamSos(): Promise<ScamSosResponse> {
    return this.request<ScamSosResponse>("/api/v1/scam-sos");
  }

  async getRoadmap(): Promise<RoadmapResponse> {
    return this.request<RoadmapResponse>("/api/v1/trust-center/roadmap");
  }

  async getGlossary(): Promise<GlossaryResponse> {
    return this.request<GlossaryResponse>("/api/v1/trust-center/glossary");
  }

  async getServiceStatus(): Promise<ServiceStatusResponse> {
    return this.request<ServiceStatusResponse>("/api/v1/trust-center/service-status");
  }

  // ── Device/account security checkups + Passkey readiness (item F) ──────
  async listCheckupGuides(): Promise<CheckupGuideSummary[]> {
    const res = await this.request<CheckupListResponse>("/api/v1/checkups/guides");
    return res.guides;
  }

  async getCheckupGuide(guideId: string): Promise<CheckupGuide> {
    return this.request<CheckupGuide>(`/api/v1/checkups/guides/${encodeURIComponent(guideId)}`);
  }

  // ── Sensitive-information redaction preview (item G) ────────────────────
  async previewRedaction(text: string): Promise<RedactionPreviewResponse> {
    return this.request<RedactionPreviewResponse>("/api/v1/redaction-preview", {
      method: "POST",
      body: JSON.stringify({ text }),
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

  /** The password itself never leaves the browser — only its SHA-1 hash
   *  does, and the hash is discarded server-side right after this one
   *  request (see src/app/password-checker/page.tsx). */
  async checkPasswordExposure(passwordSha1: string): Promise<PasswordExposureCheckResponse> {
    return this.request<PasswordExposureCheckResponse>("/api/v1/breach/check-password", {
      method: "POST",
      body: JSON.stringify({ password_sha1: passwordSha1 }),
    });
  }

  // ── Digital vault ─────────────────────────────────────────────────────

  async listVaultItems(): Promise<VaultItemListResponse> {
    return this.request("/api/v1/vault/items");
  }

  async createVaultItem(category: VaultCategory, label: string, value: string): Promise<VaultItemWriteResponse> {
    return this.request("/api/v1/vault/items", {
      method: "POST",
      body: JSON.stringify({ category, label, value }),
    });
  }

  async getVaultItem(id: string): Promise<VaultItemDetail> {
    return this.request(`/api/v1/vault/items/${encodeURIComponent(id)}`);
  }

  async updateVaultItem(id: string, patch: { label?: string; value?: string }): Promise<VaultItemWriteResponse> {
    return this.request(`/api/v1/vault/items/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  }

  async deleteVaultItem(id: string): Promise<{ deleted: boolean }> {
    return this.request(`/api/v1/vault/items/${encodeURIComponent(id)}`, { method: "DELETE" });
  }

  // ── Trusted family circle + emergency vault access ──────────────────────

  async createCircleInvite(): Promise<CircleInviteCreateResponse> {
    return this.request("/api/v1/circle/invite", { method: "POST" });
  }

  async acceptCircleInvite(code: string): Promise<CircleInviteAcceptResponse> {
    return this.request("/api/v1/circle/accept", {
      method: "POST",
      body: JSON.stringify({ code }),
    });
  }

  async listCircleMembers(): Promise<CircleMemberListResponse> {
    return this.request("/api/v1/circle/members");
  }

  async removeCircleMember(memberUid: string): Promise<{ removed: boolean }> {
    return this.request(`/api/v1/circle/members/${encodeURIComponent(memberUid)}`, { method: "DELETE" });
  }

  async requestVaultAccess(ownerUid: string, reason?: string): Promise<VaultAccessRequestItem> {
    return this.request("/api/v1/circle/vault-access/request", {
      method: "POST",
      body: JSON.stringify({ owner_uid: ownerUid, ...(reason ? { reason } : {}) }),
    });
  }

  async listIncomingVaultAccessRequests(): Promise<VaultAccessRequestListResponse> {
    return this.request("/api/v1/circle/vault-access/requests");
  }

  async listSentVaultAccessRequests(): Promise<VaultAccessRequestListResponse> {
    return this.request("/api/v1/circle/vault-access/sent");
  }

  async decideVaultAccessRequest(reqId: string, approve: boolean): Promise<VaultAccessRequestItem> {
    return this.request(`/api/v1/circle/vault-access/${encodeURIComponent(reqId)}/decide`, {
      method: "POST",
      body: JSON.stringify({ approve }),
    });
  }

  async requestSecondOpinion(
    responderUid: string,
    historyEntryId: string,
    note?: string,
  ): Promise<SecondOpinionRequestItem> {
    return this.request("/api/v1/circle/second-opinion/request", {
      method: "POST",
      body: JSON.stringify({
        responder_uid: responderUid,
        history_entry_id: historyEntryId,
        ...(note ? { note } : {}),
      }),
    });
  }

  async listIncomingSecondOpinions(): Promise<SecondOpinionRequestListResponse> {
    return this.request("/api/v1/circle/second-opinion/requests");
  }

  async listSentSecondOpinions(): Promise<SecondOpinionRequestListResponse> {
    return this.request("/api/v1/circle/second-opinion/sent");
  }

  async respondSecondOpinion(
    reqId: string,
    opinion: SecondOpinionValue,
    opinionNote?: string,
  ): Promise<SecondOpinionRequestItem> {
    return this.request(`/api/v1/circle/second-opinion/${encodeURIComponent(reqId)}/respond`, {
      method: "POST",
      body: JSON.stringify({ opinion, ...(opinionNote ? { opinion_note: opinionNote } : {}) }),
    });
  }

  async declineSecondOpinion(reqId: string): Promise<SecondOpinionRequestItem> {
    return this.request(`/api/v1/circle/second-opinion/${encodeURIComponent(reqId)}/decline`, { method: "POST" });
  }

  async getFamilySafetyPlan(): Promise<FamilySafetyPlanResponse> {
    return this.request("/api/v1/circle/safety-plan");
  }

  async requestCheckin(responderUid: string, note?: string): Promise<CheckinRequestItem> {
    return this.request("/api/v1/circle/checkin/request", {
      method: "POST",
      body: JSON.stringify({ responder_uid: responderUid, ...(note ? { note } : {}) }),
    });
  }

  async listIncomingCheckins(): Promise<CheckinRequestListResponse> {
    return this.request("/api/v1/circle/checkin/requests");
  }

  async listSentCheckins(): Promise<CheckinRequestListResponse> {
    return this.request("/api/v1/circle/checkin/sent");
  }

  async respondCheckin(
    reqId: string,
    response: CheckinResponseValue,
    responseNote?: string,
  ): Promise<CheckinRequestItem> {
    return this.request(`/api/v1/circle/checkin/${encodeURIComponent(reqId)}/respond`, {
      method: "POST",
      body: JSON.stringify({ response, ...(responseNote ? { response_note: responseNote } : {}) }),
    });
  }

  // ── Check history ────────────────────────────────────────────────────────

  async logHistory(kind: HistoryKind, verdict: string, summary: string, category?: string | null): Promise<HistoryLogResponse> {
    return this.request("/api/v1/history/log", {
      method: "POST",
      body: JSON.stringify({ kind, verdict, summary, category: category ?? null }),
    });
  }

  async listHistory(limit = 50): Promise<HistoryListResponse> {
    return this.request(`/api/v1/history?limit=${limit}`);
  }

  async deleteHistoryEntry(id: string): Promise<HistoryClearResponse> {
    return this.request(`/api/v1/history/${encodeURIComponent(id)}`, { method: "DELETE" });
  }

  async clearHistory(): Promise<HistoryClearResponse> {
    return this.request("/api/v1/history", { method: "DELETE" });
  }

  // ── Safety toolkit preferences ────────────────────────────────────────────

  async getToolkitPreferences(): Promise<ToolkitPreferences> {
    return this.request("/api/v1/toolkit/preferences");
  }

  async updateToolkitPreferences(patch: ToolkitPreferencesUpdate): Promise<ToolkitPreferences> {
    return this.request("/api/v1/toolkit/preferences", {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  }

  // ── Family learning challenge (Milestone 2.7) ────────────────────────────

  /** Records a finished lesson for the signed-in caller and persists a real
   * Guard Score + learning-streak update — only "daily" lessons move the
   * streak; the others still award Guard Score. */
  async recordLearnProgress(lessonType: LearnLessonType, lessonId: string): Promise<LearnProgressResponse> {
    return this.request("/api/v1/learn/progress", {
      method: "POST",
      body: JSON.stringify({ lesson_type: lessonType, lesson_id: lessonId }),
    });
  }

  /** Your own streak plus any circle member's who has opted in via
   * shares_learning_progress — a member who hasn't opted in is left out
   * entirely, never shown with a zero. */
  async getLearningChallenge(): Promise<FamilyChallengeResponse> {
    return this.request("/api/v1/circle/learning-challenge");
  }

  // ── My learning journey (Milestone 3.5) ──────────────────────────────────

  /** Real completion history (not just the aggregate score/streak) — see
   * recordLearnProgress, which is what writes each event this reads back. */
  async getLearningJourney(): Promise<LearningJourneyResponse> {
    return this.request("/api/v1/learn/journey");
  }

  // ── Personalized threat alerts ───────────────────────────────────────────

  /** Public community/curated alert feed — no auth required. */
  async getAlertFeed(limit = 10): Promise<AlertFeedResponse> {
    return this.request(`/api/v1/alerts/feed?limit=${limit}`);
  }
}

export const api = new NerinestAPI();
