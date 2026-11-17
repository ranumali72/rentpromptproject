"use client";

import { Suspense, useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useBudget } from "./hooks";
import { CampaignsTab } from "./CampaignsTab";
import { AgentTab } from "./AgentTab";
import { SettingsTab } from "./SettingsTab";
import { ANALYTICS_HREF, formatCompact, formatExact } from "./lib/display";
import { EngineStatusBadge, PageHeader } from "./ui";

const TABS = ["campaigns", "agent", "settings"] as const;
type TabKey = (typeof TABS)[number];
const isTab = (v: string | null): v is TabKey => !!v && (TABS as readonly string[]).includes(v);

function Inner() {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const raw = search.get("tab");
  const tab: TabKey = isTab(raw) ? raw : "campaigns"; // unknown or old values fall back to campaigns

  const budget = useBudget();

  const setTab = useCallback(
    (next: string) => {
      const params = new URLSearchParams(search.toString());
      params.set("tab", next);
      // Tab-scoped params must not leak into another tab (would reopen an editor on return).
      params.delete("edit");
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, search],
  );

  const b = budget.data;

  return (
    <div className="mx-auto w-full max-w-[72rem] space-y-6 whitespace-normal px-4 py-6 sm:px-6">
      <PageHeader
        title="Email campaigns"
        description="Send emails and in-app messages to your users."
        actions={
          <Button asChild variant="outline">
            <Link href={ANALYTICS_HREF}>
              <BarChart3 className="mr-2 h-4 w-4" aria-hidden="true" /> Analytics
            </Link>
          </Button>
        }
      />

      <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm" aria-live="polite">
        {budget.isLoading ? (
          <Skeleton className="h-8 w-56" />
        ) : b ? (
          <span
            className="max-w-full truncate rounded-full border border-border px-3 py-1 tabular-nums"
            title={`Month ${formatExact(b.campaignSentThisMonth)} / ${formatExact(b.campaignMonthlyAllowance)} · Today ${formatExact(b.availableToday)} left`}
          >
            Month {formatCompact(b.campaignSentThisMonth)} / {formatCompact(b.campaignMonthlyAllowance)} · Today {formatCompact(b.availableToday)} left
          </span>
        ) : budget.isError ? (
          <span className="text-muted-foreground">Quota unavailable</span>
        ) : null}
        <EngineStatusBadge onOpenSettings={() => setTab("settings")} />
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <div className="max-w-full overflow-x-auto">
          <TabsList>
            <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
            <TabsTrigger value="agent">Agent</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="campaigns" className="mt-4">
          {tab === "campaigns" ? <CampaignsTab /> : null}
        </TabsContent>
        <TabsContent value="agent" className="mt-4">
          {tab === "agent" ? <AgentTab /> : null}
        </TabsContent>
        <TabsContent value="settings" className="mt-4">
          {tab === "settings" ? <SettingsTab /> : null}
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function EmailCampaignsDashboard() {
  return (
    <Suspense fallback={<Skeleton className="m-6 h-40" />}>
      <Inner />
    </Suspense>
  );
}
