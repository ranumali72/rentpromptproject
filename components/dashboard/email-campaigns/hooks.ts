"use client";

import { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAnalyticsFilter } from "@/app/hooks/use-analytics";
import * as api from "./api";
import { windowToParams } from "./lib/display";
import type {
  AnalyticsParams,
  CampaignInput,
  LaunchBody,
  ListCampaignsParams,
  PreviewAudienceBody,
  PreviewRenderBody,
  ProposalStatus,
  RecipientsParams,
  SettingsPatch,
  TestSendBody,
} from "./api";

/** React Query layer over api.ts. All keys live under ["admin", "email-campaigns", ...]. */

const ROOT = ["admin", "email-campaigns"] as const;

export const emailCampaignKeys = {
  all: ROOT,
  meta: () => [...ROOT, "meta"] as const,
  templates: () => [...ROOT, "templates"] as const,
  lists: () => [...ROOT, "list"] as const,
  list: (p: ListCampaignsParams) => [...ROOT, "list", p] as const,
  details: () => [...ROOT, "detail"] as const,
  detail: (id: string) => [...ROOT, "detail", id] as const,
  analytics: (p: AnalyticsParams) => [...ROOT, "analytics", p] as const,
  analyticsAll: () => [...ROOT, "analytics"] as const,
  stats: (id: string) => [...ROOT, "stats", id] as const,
  recipients: (id: string, p: RecipientsParams) => [...ROOT, "recipients", id, p] as const,
  settings: () => [...ROOT, "settings"] as const,
  budget: () => [...ROOT, "budget"] as const,
  engine: () => [...ROOT, "engine"] as const,
  agent: () => [...ROOT, "agent"] as const,
  agentOverview: () => [...ROOT, "agent", "overview"] as const,
  agentProposals: (status?: string) => [...ROOT, "agent", "proposals", status ?? "all"] as const,
  agentAnalytics: (p: AnalyticsParams) => [...ROOT, "agent", "analytics", p] as const,
};

/** Shared by every query: admin data, no refetch-on-focus storms, and never retry auth/validation failures. */
const baseQuery = {
  refetchOnWindowFocus: false,
  retry: (count: number, err: unknown) => {
    const status = api.isApiError(err) ? err.status : 0;
    if (status >= 400 && status < 500) return false;
    return count < 1;
  },
} as const;

/** `value`, updated only after it stopped changing for `ms` (search boxes). */
export function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** Asks before closing or reloading the tab while `active` (unsaved edits). */
export function useUnsavedChangesWarning(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [active]);
}

/* ---------------- Queries ---------------- */

/** Registry, limits, variables, settings bounds. Changes only on deploy. */
export function useCampaignMeta(enabled = true) {
  return useQuery({
    queryKey: emailCampaignKeys.meta(),
    queryFn: ({ signal }) => api.fetchMeta(signal),
    staleTime: 5 * 60_000,
    enabled,
    ...baseQuery,
  });
}

/** The template library rendered with the house theme. Returns the array. */
export function useTemplates(enabled = true) {
  return useQuery({
    queryKey: emailCampaignKeys.templates(),
    queryFn: ({ signal }) => api.fetchTemplates(signal).then((r) => r.templates),
    staleTime: 5 * 60_000,
    enabled,
    ...baseQuery,
  });
}

/** Statuses where the sender is still working, so the UI should poll. */
const LIVE_STATUSES: readonly string[] = ["scheduled", "preparing", "sending"];
export const isLiveStatus = (status: string | null | undefined): boolean => !!status && LIVE_STATUSES.includes(status);

type PollInterval = number | false | (() => number | false);

export function useCampaignList(params: ListCampaignsParams = {}, enabled = true) {
  return useQuery({
    queryKey: emailCampaignKeys.list(params),
    queryFn: ({ signal }) => api.fetchCampaigns(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    // Poll every 5s while any listed campaign is still scheduled, preparing or sending.
    refetchInterval: (q) => (q.state.data?.docs?.some((c) => isLiveStatus(c.status)) ? 5_000 : false),
    enabled,
    ...baseQuery,
  });
}

/** `refetchInterval` (ms) lets the detail page poll while a campaign is sending. */
export function useCampaign(id: string | undefined, opts: { refetchInterval?: PollInterval } = {}) {
  return useQuery({
    queryKey: emailCampaignKeys.detail(id ?? ""),
    queryFn: ({ signal }) => api.fetchCampaign(id as string, signal).then((r) => r.campaign),
    enabled: !!id,
    staleTime: 10_000,
    refetchInterval: opts.refetchInterval ?? false,
    ...baseQuery,
  });
}

/** The shared admin analytics filter (URL ?range=&from=&to=) as email analytics params; a stable object per window. */
function useReportParams(): AnalyticsParams {
  const { range, from, to, tz } = useAnalyticsFilter();
  return useMemo(() => windowToParams({ range, from, to, tz }), [range, from, to, tz]);
}

/** Campaign report for the selected window. Shared by the analytics view, its export button and the dashboard card. */
export function useEmailCampaignReport() {
  const params = useReportParams();
  return useQuery({
    queryKey: emailCampaignKeys.analytics(params),
    queryFn: ({ signal }) => api.fetchAnalytics(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 10_000, // the backend caches each filter set for ~10s
    refetchInterval: 30_000,
    ...baseQuery,
  });
}

export function useCampaignStats(id: string | undefined, opts: { refetchInterval?: PollInterval } = {}) {
  // The drawer's daily chart uses the same days as the dashboard (the viewer's zone); the key prefix still matches the
  // existing stats invalidations.
  const { tz } = useAnalyticsFilter();
  return useQuery({
    queryKey: [...emailCampaignKeys.stats(id ?? ""), tz],
    queryFn: ({ signal }) => api.fetchCampaignStats(id as string, tz, signal),
    enabled: !!id,
    staleTime: 15_000,
    refetchInterval: opts.refetchInterval ?? false,
    ...baseQuery,
  });
}

export function useRecipients(id: string | undefined, params: RecipientsParams = {}) {
  return useQuery({
    queryKey: emailCampaignKeys.recipients(id ?? "", params),
    queryFn: ({ signal }) => api.fetchRecipients(id as string, params, signal),
    enabled: !!id,
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    ...baseQuery,
  });
}

export function useCampaignSettings() {
  return useQuery({
    queryKey: emailCampaignKeys.settings(),
    queryFn: ({ signal }) => api.fetchSettings(signal),
    staleTime: 30_000,
    ...baseQuery,
  });
}

export function useBudget(enabled = true) {
  return useQuery({
    queryKey: emailCampaignKeys.budget(),
    queryFn: ({ signal }) => api.fetchBudget(signal).then((r) => r.budget),
    staleTime: 30_000,
    refetchInterval: 30_000,
    enabled,
    ...baseQuery,
  });
}

/** Sender heartbeat (shares the budget endpoint). Polled so a stuck sender becomes visible. */
export function useEngineStatus(enabled = true) {
  return useQuery({
    queryKey: emailCampaignKeys.engine(),
    queryFn: ({ signal }) => api.fetchBudget(signal).then((r) => r.engine ?? null),
    staleTime: 10_000,
    refetchInterval: 15_000,
    enabled,
    ...baseQuery,
    refetchOnWindowFocus: true,
  });
}

/* ---------------- Mutations ---------------- */

/** Anything that changes campaign state also changes list rows, analytics and the budget. */
function useInvalidate() {
  const qc = useQueryClient();
  return {
    lists: () => qc.invalidateQueries({ queryKey: emailCampaignKeys.lists() }),
    campaign: (id: string) =>
      Promise.all([
        qc.invalidateQueries({ queryKey: emailCampaignKeys.detail(id) }),
        qc.invalidateQueries({ queryKey: emailCampaignKeys.stats(id) }),
        qc.invalidateQueries({ queryKey: emailCampaignKeys.lists() }),
        qc.invalidateQueries({ queryKey: emailCampaignKeys.analyticsAll() }),
        qc.invalidateQueries({ queryKey: emailCampaignKeys.budget() }),
        qc.invalidateQueries({ queryKey: emailCampaignKeys.engine() }),
      ]),
    settings: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: emailCampaignKeys.settings() }),
        qc.invalidateQueries({ queryKey: emailCampaignKeys.budget() }),
        qc.invalidateQueries({ queryKey: emailCampaignKeys.engine() }),
        qc.invalidateQueries({ queryKey: emailCampaignKeys.analyticsAll() }),
        qc.invalidateQueries({ queryKey: emailCampaignKeys.lists() }),
      ]),
    qc,
  };
}

export function useCreateCampaign() {
  const inv = useInvalidate();
  return useMutation({
    mutationFn: (input: CampaignInput) => api.createCampaign(input),
    onSuccess: () => inv.lists(),
  });
}

export function useUpdateCampaign() {
  const inv = useInvalidate();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<CampaignInput> }) => api.updateCampaign(id, input),
    onSuccess: (_d, v) => inv.campaign(v.id),
  });
}

export function useDeleteCampaign() {
  const inv = useInvalidate();
  return useMutation({
    mutationFn: (id: string) => api.deleteCampaign(id),
    onSuccess: (_d, id) => {
      inv.qc.removeQueries({ queryKey: emailCampaignKeys.detail(id) });
      return inv.lists();
    },
  });
}

export function useLaunchCampaign() {
  const inv = useInvalidate();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string } & Omit<LaunchBody, "confirm">) =>
      api.launchCampaign(id, { confirm: true, ...body }),
    onSuccess: (_d, v) => inv.campaign(v.id),
  });
}

export function usePauseCampaign() {
  const inv = useInvalidate();
  return useMutation({ mutationFn: (id: string) => api.pauseCampaign(id), onSuccess: (_d, id) => inv.campaign(id) });
}

export function useResumeCampaign() {
  const inv = useInvalidate();
  return useMutation({
    mutationFn: (arg: string | { id: string; confirmCount?: number }) =>
      typeof arg === "string" ? api.resumeCampaign(arg) : api.resumeCampaign(arg.id, arg.confirmCount),
    onSuccess: (_d, arg) => inv.campaign(typeof arg === "string" ? arg : arg.id),
  });
}

export function useCancelCampaign() {
  const inv = useInvalidate();
  return useMutation({ mutationFn: (id: string) => api.cancelCampaign(id), onSuccess: (_d, id) => inv.campaign(id) });
}

export function useDuplicateCampaign() {
  const inv = useInvalidate();
  return useMutation({ mutationFn: (id: string) => api.duplicateCampaign(id), onSuccess: () => inv.lists() });
}

/** Read-only previews as mutations: they are POSTs fired on demand (debounce in the caller). */
export function usePreviewAudience() {
  return useMutation({ mutationFn: (body: PreviewAudienceBody) => api.previewAudience(body) });
}

export function usePreviewRender() {
  return useMutation({ mutationFn: (body: PreviewRenderBody) => api.previewRender(body) });
}

export function useSendTest() {
  return useMutation({ mutationFn: (body: TestSendBody) => api.sendTest(body) });
}

export function useExportRecipientsCsv() {
  return useMutation({
    mutationFn: ({ id, ...p }: { id: string } & Omit<RecipientsParams, "page" | "limit">) =>
      api.exportRecipientsCsv(id, p),
  });
}

export function useUpdateSettings() {
  const inv = useInvalidate();
  return useMutation({
    mutationFn: (patch: SettingsPatch) => api.updateSettings(patch),
    onSuccess: (data) => {
      inv.qc.setQueryData(emailCampaignKeys.settings(), data);
      return inv.settings();
    },
  });
}

/* ---------------- Email agent ---------------- */

/** Overview of the agent. While a run is in flight it polls fast, so the result shows up without a refresh. */
export function useAgentOverview() {
  return useQuery({
    queryKey: emailCampaignKeys.agentOverview(),
    queryFn: ({ signal }) => api.fetchAgentOverview(signal),
    staleTime: 10_000,
    refetchInterval: (q) => (q.state.data?.runs[0]?.status === "running" ? 3_000 : 30_000),
    ...baseQuery,
  });
}

/** Agent report for the selected window: runs, tokens and cost, proposals and their drafts, health checks. The backend caches ~30s. */
export function useEmailAgentReport() {
  const params = useReportParams();
  return useQuery({
    queryKey: emailCampaignKeys.agentAnalytics(params),
    queryFn: ({ signal }) => api.fetchAgentAnalytics(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    refetchInterval: 30_000,
    ...baseQuery,
  });
}

export function useAgentProposals(status?: ProposalStatus, enabled = true) {
  return useQuery({
    queryKey: emailCampaignKeys.agentProposals(status),
    queryFn: ({ signal }) => api.fetchAgentProposals(status, signal).then((r) => r.proposals),
    staleTime: 10_000,
    enabled,
    ...baseQuery,
  });
}

export function useUpdateAgentSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (enabled: boolean) => api.updateAgentSettings(enabled),
    onSuccess: () => qc.invalidateQueries({ queryKey: emailCampaignKeys.agent() }),
  });
}

export function useRunAgent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.runAgent(),
    onSuccess: () => qc.invalidateQueries({ queryKey: emailCampaignKeys.agent() }),
  });
}

/** Approving launches a real campaign, so it refreshes everything a launch refreshes. */
export function useApproveProposal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, confirmCount }: { id: string; confirmCount?: number }) => api.approveProposal(id, confirmCount),
    onSettled: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: emailCampaignKeys.agent() }),
        qc.invalidateQueries({ queryKey: emailCampaignKeys.lists() }),
        qc.invalidateQueries({ queryKey: emailCampaignKeys.budget() }),
        qc.invalidateQueries({ queryKey: emailCampaignKeys.engine() }),
      ]),
  });
}

export function useRejectProposal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, note }: { id: string; note?: string }) => api.rejectProposal(id, note),
    onSuccess: () => qc.invalidateQueries({ queryKey: emailCampaignKeys.agent() }),
  });
}
