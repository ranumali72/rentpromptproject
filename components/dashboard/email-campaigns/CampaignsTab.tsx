"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Copy, MoreHorizontal, Pause, Pencil, Play, Plus, Rocket, Search, Trash2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { CampaignEditor } from "./CampaignEditor";
import { LaunchDialog } from "./LaunchDialog";
import { TemplateGallery } from "./TemplateGallery";
import { errorMessage, type CampaignListRow, type EmailTemplate } from "./api";
import {
  useCampaignList,
  useCampaignMeta,
  useCancelCampaign,
  useDebounced,
  useDeleteCampaign,
  useDuplicateCampaign,
  usePauseCampaign,
  useResumeCampaign,
} from "./hooks";
import { CAN_CANCEL, CAN_EDIT, CAN_LAUNCH, CAN_PAUSE, CAN_RESUME, STATUS_LABEL, formatDateTime, formatExact, typeLabel } from "./lib/display";
import { Notice, Num, SortHead, StatusBadge } from "./ui";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;
const ALL = "all";
type SortKey = "name" | "type" | "status" | "sendAt" | "createdAt" | "updatedAt";
type View = { kind: "list" } | { kind: "pick" } | { kind: "edit"; id?: string; template?: EmailTemplate | null };
type Pending = { action: "delete" | "cancel"; campaign: CampaignListRow };

const errMsg = errorMessage;

export function CampaignsTab() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // `?edit=<id>` (from CampaignDetail's Edit link) opens the editor straight away.
  const [view, setView] = useState<View>(() => {
    const e = searchParams?.get("edit");
    return e && /^[a-f0-9]{24}$/i.test(e) ? { kind: "edit", id: e.toLowerCase() } : { kind: "list" };
  });

  const close = () => {
    setView({ kind: "list" });
    if (searchParams?.has("edit")) {
      const next = new URLSearchParams(searchParams.toString());
      next.delete("edit");
      const s = next.toString();
      router.replace(s ? `${pathname}?${s}` : pathname);
    }
  };

  if (view.kind === "pick") return <TemplateGallery onPick={(template) => setView({ kind: "edit", template })} onCancel={() => setView({ kind: "list" })} />;
  if (view.kind === "edit") {
    // After saving, the campaign page is the next step: it has Launch, the preview and the audience.
    const saved = (id?: string) => (id ? router.push(`/dashboard/email-campaigns/${encodeURIComponent(id)}`) : close());
    return <CampaignEditor campaignId={view.id} initialTemplate={view.template} onDone={saved} onCancel={close} />;
  }
  return <CampaignList onNew={() => setView({ kind: "pick" })} onEdit={(id) => setView({ kind: "edit", id })} />;
}

/* ---------------- List ---------------- */

function CampaignList({ onNew, onEdit }: { onNew: () => void; onEdit: (id: string) => void }) {
  const router = useRouter();
  const meta = useCampaignMeta();
  const [search, setSearch] = useState("");
  const q = useDebounced(search.trim(), 350);
  const [type, setType] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [pageState, setPageState] = useState({ page: 1, resetKey: "" });
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: "createdAt", desc: true });
  const [launching, setLaunching] = useState<CampaignListRow | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);

  // Page resets to 1 whenever any filter/search/sort changes (derived, no effect needed).
  const resetKey = [q, type, status, sort.key, sort.desc].join("|");
  const page = pageState.resetKey === resetKey ? pageState.page : 1;
  const setPage = (fn: (p: number) => number) => setPageState({ page: fn(page), resetKey });

  const list = useCampaignList({
    q: q || undefined,
    type: type === ALL ? undefined : type,
    status: status === ALL ? undefined : status,
    page,
    limit: PAGE_SIZE,
    sort: `${sort.desc ? "-" : ""}${sort.key}`,
  });

  const pause = usePauseCampaign();
  const resume = useResumeCampaign();
  const cancel = useCancelCampaign();
  const del = useDeleteCampaign();
  const dup = useDuplicateCampaign();

  const typeName = (key: string) => typeLabel(meta.data, key);

  function run<T>(p: Promise<T>, ok: string, fail: string) {
    p.then(() => toast.success(ok)).catch((e) => toast.error(errMsg(e, fail)));
  }

  function toggleSort(key: SortKey) {
    setSort((s) => (s.key === key ? { key, desc: !s.desc } : { key, desc: false }));
  }

  const data = list.data;
  const filtered = !!q || type !== ALL || status !== ALL;

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input aria-label="Search campaigns" className="h-10 pl-9" maxLength={100} placeholder="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <FilterSelect label="Type" allLabel="All types" value={type} onChange={setType} options={(meta.data?.types ?? []).map((t) => ({ value: t.key, label: t.label }))} />
        <FilterSelect label="Status" allLabel="All statuses" value={status} onChange={setStatus} options={(meta.data?.statuses ?? []).map((s) => ({ value: s, label: STATUS_LABEL[s] ?? s }))} />
        <Button onClick={onNew} className="ml-auto shrink-0">
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
          New campaign
        </Button>
      </div>

      {list.isError && (
        <Notice
          tone="error"
          action={
            <Button size="sm" variant="outline" onClick={() => void list.refetch()}>
              Retry
            </Button>
          }
        >
          {errMsg(list.error, "Could not load campaigns.")}
        </Notice>
      )}

      {list.isLoading && (
        <div className="space-y-2" role="status" aria-label="Loading campaigns">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      )}

      {data && data.docs.length === 0 && (
        <div className="space-y-2 rounded-lg border border-dashed border-border p-8 text-center">
          <p className="font-medium">{filtered ? "No campaigns match" : "No campaigns yet"}</p>
          <p className="text-sm text-muted-foreground">{filtered ? "Clear the search or filters." : "Create your first campaign to reach your users."}</p>
          {!filtered && (
            <Button onClick={onNew}>
              <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
              New campaign
            </Button>
          )}
        </div>
      )}

      {data && data.docs.length > 0 && (
        <>
          <Card className={cn("min-w-0 overflow-hidden", list.isFetching && "opacity-70")} aria-busy={list.isFetching}>
            <div className="overflow-x-auto">
              <Table className="min-w-[640px]">
                <TableHeader>
                  <TableRow>
                    <SortHead label="Name" active={sort.key === "name"} dir={sort.desc ? "desc" : "asc"} onSort={() => toggleSort("name")} />
                    <SortHead label="Type" active={sort.key === "type"} dir={sort.desc ? "desc" : "asc"} onSort={() => toggleSort("type")} />
                    <SortHead label="Status" active={sort.key === "status"} dir={sort.desc ? "desc" : "asc"} onSort={() => toggleSort("status")} />
                    <TableHead className="text-right">Audience</TableHead>
                    <SortHead label="Send time" active={sort.key === "sendAt"} dir={sort.desc ? "desc" : "asc"} onSort={() => toggleSort("sendAt")} />
                    <TableHead className="w-12">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.docs.map((c) => (
                    <TableRow key={c.id} className="cursor-pointer" onClick={() => router.push(`/dashboard/email-campaigns/${c.id}`)}>
                      <TableCell className="font-medium">
                        <div className="max-w-[280px]">
                        <Link
                          href={`/dashboard/email-campaigns/${c.id}`}
                          title={c.name}
                          className="block truncate hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {c.name}
                        </Link>
                        {c.pauseReason && (
                          <span className="block truncate text-xs font-normal text-muted-foreground" title={c.pauseReason}>
                            Paused: {c.pauseReason}
                          </span>
                        )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[200px] truncate" title={typeName(c.type)}>
                          {typeName(c.type)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={c.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        {typeof c.audienceEstimate === "number" ? <Num value={c.audienceEstimate} /> : <span className="text-muted-foreground">-</span>}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm">{formatDateTime(c.launchedAt ?? c.sendAt)}</TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label={`Actions for ${c.name}`}>
                              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {CAN_EDIT(c.status) && (
                              <DropdownMenuItem onSelect={() => onEdit(c.id)}>
                                <Pencil className="mr-2 h-4 w-4" aria-hidden="true" />
                                Edit
                              </DropdownMenuItem>
                            )}
                            {CAN_LAUNCH(c.status) && (
                              <DropdownMenuItem onSelect={() => setLaunching(c)}>
                                <Rocket className="mr-2 h-4 w-4" aria-hidden="true" />
                                Launch
                              </DropdownMenuItem>
                            )}
                            {CAN_PAUSE(c.status) && (
                              <DropdownMenuItem onSelect={() => run(pause.mutateAsync(c.id), "Campaign paused", "Could not pause the campaign.")}>
                                <Pause className="mr-2 h-4 w-4" aria-hidden="true" />
                                Pause
                              </DropdownMenuItem>
                            )}
                            {CAN_RESUME(c.status) && (
                              <DropdownMenuItem onSelect={() => run(resume.mutateAsync(c.id), "Campaign resumed", "Could not resume the campaign.")}>
                                <Play className="mr-2 h-4 w-4" aria-hidden="true" />
                                Resume
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem onSelect={() => run(dup.mutateAsync(c.id), "Duplicated as a new draft", "Could not duplicate the campaign.")}>
                              <Copy className="mr-2 h-4 w-4" aria-hidden="true" />
                              Duplicate
                            </DropdownMenuItem>
                            {CAN_CANCEL(c.status) && <DropdownMenuSeparator />}
                            {CAN_CANCEL(c.status) && (
                              <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setPending({ action: "cancel", campaign: c })}>
                                <XCircle className="mr-2 h-4 w-4" aria-hidden="true" />
                                Cancel
                              </DropdownMenuItem>
                            )}
                            {c.status === "draft" && (
                              <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setPending({ action: "delete", campaign: c })}>
                                <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
                                Delete
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <p className="text-muted-foreground" aria-live="polite">
              {formatExact(data.totalDocs)} campaign{data.totalDocs === 1 ? "" : "s"} · page {data.page} of {Math.max(1, data.totalPages)}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={!data.hasPrevPage} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled={!data.hasNextPage} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      {launching && <LaunchDialog campaign={launching} open onOpenChange={(o) => !o && setLaunching(null)} />}

      <AlertDialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{pending?.action === "delete" ? "Delete this draft?" : "Cancel this campaign?"}</AlertDialogTitle>
            <AlertDialogDescription className="break-words [overflow-wrap:anywhere]">
              {pending?.action === "delete"
                ? `"${pending.campaign.name}" will be deleted for good.`
                : `"${pending?.campaign.name}" stops sending and can't be resumed. Emails already sent stay sent.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!pending) return;
                const { action, campaign } = pending;
                if (action === "delete") run(del.mutateAsync(campaign.id), "Draft deleted", "Could not delete the draft.");
                else run(cancel.mutateAsync(campaign.id), "Campaign cancelled", "Could not cancel the campaign.");
                setPending(null);
              }}
            >
              {pending?.action === "delete" ? "Delete draft" : "Cancel campaign"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function FilterSelect({
  label,
  allLabel,
  value,
  onChange,
  options,
}: {
  label: string;
  allLabel: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="h-10 w-full min-w-0 sm:w-[180px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
