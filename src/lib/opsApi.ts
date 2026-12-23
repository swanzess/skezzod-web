"use client";

/**
 * Operations Center — typed client for the workspace 1 (Threat Intel &
 * Editorial) and workspace 3 (System Health & Security) backend routes
 * (app/api/v1/routes/ops_threat_intel.py / ops_system_health.py).
 *
 * Deliberately separate from lib/api.ts's NerinestAPI: every request here
 * is authorized with the Ops Center's own session token (getOpsToken, from
 * opsAuth.ts) — never the customer session's token — matching the same
 * session-isolation the sign-in/enrollment pages already established.
 */
import { ENV } from "./env";
import { getOpsToken } from "./opsAuth";

export type OpsWorkspace =
  | "threat_intel_editorial"
  | "system_health_security"
  | "access_vendor_management"
  | "privacy_operations"
  | "product_platform_management"
  | "moderation";

export interface OpsThreatIntelItem {
  id: string;
  source: string;
  source_label: string;
  url: string;
  title: string;
  summary: string;
  category: string;
  severity: string;
  retracted: boolean;
  published_at?: string | null;
  fetched_at?: string | null;
}

export interface OpsThreatIntelItemUpdate {
  title?: string;
  summary?: string;
  category?: string;
  severity?: string;
}

export interface OpsAuditLogEntry {
  uid: string;
  workspace: string;
  action: string;
  success: boolean;
  detail?: string | null;
  timestamp: string;
}

export interface OpsSystemHealthOverview {
  app_env: string;
  is_production: boolean;
  require_auth_enabled: boolean;
  app_check_enforcing: boolean;
  community_reporting_enabled: boolean;
  stripe_configured: boolean;
  rate_limit_free: number;
  rate_limit_paid: number;
}

export interface OpsVaultEncryptionMigrationResult {
  users_scanned: number;
  twofa_seeds_migrated: number;
  vault_entries_migrated: number;
  incident_summaries_migrated: number;
  incident_events_migrated: number;
  incident_evidence_migrated: number;
  already_migrated_skipped: number;
  unreadable_legacy_values: string[];
}

export interface OpsAccessAdmin {
  uid: string;
  role: string;
  workspaces: string[];
}

export interface OpsVendorEntry {
  capability: string;
  internally_buildable_slice: string;
  vendor_dependent_slice: string;
  recommended_vendor: string;
  status: string;
}

export interface OpsPrivacyOverview {
  account_deletion_cascades_to_mirrored_copies: boolean;
  personal_vault_encrypted_at_rest: boolean;
  personal_vault_security_reviewed: boolean;
  personal_vault_review_open_findings: number;
  infra_level_ttl_collections: string[];
  application_level_expiry_collections: string[];
  no_ttl_or_expiry_mechanism: string[];
  community_reporting_submission_enabled: boolean;
}

export interface OpsFeatureFlag {
  name: string;
  enabled: boolean;
  note: string;
}

export interface OpsProductOverview {
  feature_flags: OpsFeatureFlag[];
  free_daily_checks: number;
  paid_daily_cap: number;
  rate_limit_free: number;
  rate_limit_paid: number;
}

export interface OpsModerationPiiFinding {
  kind: string; // "email" | "phone" | "ssn_like" | "card_like"
  count: number;
}

export interface OpsModerationQueueItem {
  report_id: string;
  raw_description: string;
  redacted_description: string;
  pii_findings: OpsModerationPiiFinding[];
  matched_category: string;
  matched_signals: string[];
  matched_urls: string[];
  corroboration_count: number;
  created_at: string;
}

export interface CommunityReportPublicView {
  report_id: string;
  category: string;
  redacted_description: string;
  matched_signals: string[];
  corroboration_count: number;
  published_at: string;
}

export class OpsApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "OpsApiError";
    this.status = status;
  }
}

function friendlyOpsMessage(status: number, detail?: string): string {
  if (status === 403) {
    return (
      detail ||
      "You're not authorized for this Operations Center workspace, or your session wasn't " +
        "signed in with a second factor. Sign in again at /ops/signin."
    );
  }
  if (status === 503) return "Operations Center is temporarily unavailable. Try again shortly.";
  if (status >= 500) return "Our servers are busy right now. Please try again in a moment.";
  return "Something went wrong. Please try again.";
}

const BASE_URL = ENV.API_URL.replace(/\/$/, "");

async function opsRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getOpsToken();
  if (!token) {
    throw new OpsApiError(401, "Not signed in to the Operations Center. Sign in at /ops/signin.");
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (!res.ok) {
    let detail: string | undefined;
    try {
      const body = await res.json();
      detail = typeof body?.detail === "string" ? body.detail : undefined;
    } catch {
      /* ignore — not JSON */
    }
    throw new OpsApiError(res.status, friendlyOpsMessage(res.status, detail));
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

// ── Workspace 1 — Threat Intelligence & Editorial Operations ───────────────

export async function listThreatIntelItems(): Promise<OpsThreatIntelItem[]> {
  const data = await opsRequest<{ items: OpsThreatIntelItem[] }>("/api/v1/ops/threat-intel/items");
  return data.items;
}

export async function editThreatIntelItem(
  itemId: string,
  updates: OpsThreatIntelItemUpdate,
): Promise<OpsThreatIntelItem> {
  return opsRequest<OpsThreatIntelItem>(`/api/v1/ops/threat-intel/items/${encodeURIComponent(itemId)}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export async function retractThreatIntelItem(itemId: string): Promise<OpsThreatIntelItem> {
  return opsRequest<OpsThreatIntelItem>(
    `/api/v1/ops/threat-intel/items/${encodeURIComponent(itemId)}/retract`,
    { method: "POST" },
  );
}

export async function threatIntelAuditLog(): Promise<OpsAuditLogEntry[]> {
  const data = await opsRequest<{ entries: OpsAuditLogEntry[] }>("/api/v1/ops/threat-intel/audit-log");
  return data.entries;
}

// ── Workspace 3 — System Health & Security Operations ──────────────────────

export async function systemHealthOverview(): Promise<OpsSystemHealthOverview> {
  return opsRequest<OpsSystemHealthOverview>("/api/v1/ops/system-health/overview");
}

export async function systemHealthAuditLog(): Promise<OpsAuditLogEntry[]> {
  const data = await opsRequest<{ entries: OpsAuditLogEntry[] }>("/api/v1/ops/system-health/audit-log");
  return data.entries;
}

export async function migrateVaultEncryption(): Promise<OpsVaultEncryptionMigrationResult> {
  return opsRequest<OpsVaultEncryptionMigrationResult>(
    "/api/v1/ops/system-health/migrate-vault-encryption",
    { method: "POST" },
  );
}

// ── Workspace 4 — Access & Vendor Management ────────────────────────────────

export async function listOpsAdmins(): Promise<OpsAccessAdmin[]> {
  const data = await opsRequest<{ admins: OpsAccessAdmin[] }>("/api/v1/ops/access-vendor/admins");
  return data.admins;
}

export async function listVendorEntries(): Promise<OpsVendorEntry[]> {
  const data = await opsRequest<{ vendors: OpsVendorEntry[] }>("/api/v1/ops/access-vendor/vendors");
  return data.vendors;
}

export async function accessVendorAuditLog(): Promise<OpsAuditLogEntry[]> {
  const data = await opsRequest<{ entries: OpsAuditLogEntry[] }>("/api/v1/ops/access-vendor/audit-log");
  return data.entries;
}

// ── Workspace 5 — Privacy Operations ────────────────────────────────────────

export async function privacyOverview(): Promise<OpsPrivacyOverview> {
  return opsRequest<OpsPrivacyOverview>("/api/v1/ops/privacy/overview");
}

export async function privacyAuditLog(): Promise<OpsAuditLogEntry[]> {
  const data = await opsRequest<{ entries: OpsAuditLogEntry[] }>("/api/v1/ops/privacy/audit-log");
  return data.entries;
}

// ── Workspace 6 — Product & Platform Management ─────────────────────────────

export async function productOverview(): Promise<OpsProductOverview> {
  return opsRequest<OpsProductOverview>("/api/v1/ops/product/overview");
}

export async function productAuditLog(): Promise<OpsAuditLogEntry[]> {
  const data = await opsRequest<{ entries: OpsAuditLogEntry[] }>("/api/v1/ops/product/audit-log");
  return data.entries;
}

// ── Workspace 9 — Moderation (Community Reporting human review) ────────────

export async function listModerationQueue(): Promise<OpsModerationQueueItem[]> {
  const data = await opsRequest<{ items: OpsModerationQueueItem[] }>("/api/v1/ops/moderation/queue");
  return data.items;
}

export async function approveReport(reportId: string): Promise<CommunityReportPublicView> {
  return opsRequest<CommunityReportPublicView>(
    `/api/v1/ops/moderation/${encodeURIComponent(reportId)}/approve`,
    { method: "POST" }
  );
}

export async function rejectReport(reportId: string): Promise<void> {
  await opsRequest<{ report_id: string; status: string }>(
    `/api/v1/ops/moderation/${encodeURIComponent(reportId)}/reject`,
    { method: "POST" }
  );
}

export async function moderationAuditLog(): Promise<OpsAuditLogEntry[]> {
  const data = await opsRequest<{ entries: OpsAuditLogEntry[] }>("/api/v1/ops/moderation/audit-log");
  return data.entries;
}
