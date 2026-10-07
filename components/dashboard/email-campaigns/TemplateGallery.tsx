"use client";

import { useState } from "react";
import { FileText, Monitor, Smartphone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { isApiError, type EmailTemplate } from "./api";
import { useCampaignMeta, useTemplates } from "./hooks";
import { typeLabel } from "./lib/display";
import { Notice, PageHeader } from "./ui";

const GRID = "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3";

interface TemplateGalleryProps {
  /** `null` = start from scratch. */
  onPick: (template: EmailTemplate | null) => void;
  onCancel: () => void;
  /** Inside a dialog: no page header (the dialog has its own title). */
  embedded?: boolean;
}

export function TemplateGallery({ onPick, onCancel, embedded = false }: TemplateGalleryProps) {
  const templatesQ = useTemplates();
  const meta = useCampaignMeta();
  const [preview, setPreview] = useState<EmailTemplate | null>(null);
  // "blank" is the first card here already, so the library's own blank entry is not repeated.
  const templates = (templatesQ.data ?? []).filter((t) => t.key !== "blank");

  return (
    <div className="min-w-0 space-y-6 whitespace-normal">
      {embedded ? null : (
        <PageHeader
          title="Start from a template"
          description="Pick one. You can edit everything."
          actions={
            <Button variant="outline" onClick={onCancel}>
              Back to campaigns
            </Button>
          }
        />
      )}

      {templatesQ.isError ? (
        <Notice
          tone="error"
          title="Could not load templates"
          action={
            <Button size="sm" variant="outline" onClick={() => void templatesQ.refetch()}>
              Retry
            </Button>
          }
        >
          {isApiError(templatesQ.error) ? templatesQ.error.message : "Something went wrong."}
        </Notice>
      ) : null}

      <ul className={GRID}>
        <li className="min-w-0">
          <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm">
            <div className="flex h-[220px] items-center justify-center bg-secondary/40 text-muted-foreground">
              <FileText className="h-10 w-10" aria-hidden="true" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-4 p-4">
              <div className="min-w-0 flex-1 space-y-1.5">
                <h3 className="truncate text-sm font-semibold" title="Blank">
                  Blank
                </h3>
                <p className="line-clamp-2 text-sm text-muted-foreground">Start from scratch.</p>
              </div>
              <div className="flex justify-end">
                <Button size="sm" onClick={() => onPick(null)}>
                  Use
                </Button>
              </div>
            </div>
          </article>
        </li>

        {templatesQ.isLoading
          ? Array.from({ length: 5 }).map((_, i) => (
              <li key={i} className="min-w-0" aria-hidden="true">
                <Skeleton className="h-[340px] w-full" />
              </li>
            ))
          : templates.map((t) => (
              <li key={t.key} className="min-w-0">
                <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm">
                  <div className="relative h-[220px] overflow-hidden border-b border-border bg-white">
                    <iframe
                      title={t.name}
                      sandbox=""
                      srcDoc={t.html}
                      loading="lazy"
                      tabIndex={-1}
                      className="pointer-events-none absolute left-1/2 top-0 border-0 bg-white"
                      style={{ width: 600, height: 800, transform: "translateX(-50%) scale(0.4)", transformOrigin: "top center" }}
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-4 p-4">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <h3 className="truncate text-sm font-semibold" title={t.name}>
                        {t.name}
                      </h3>
                      <p className="line-clamp-2 text-sm text-muted-foreground">{t.summary}</p>
                      <Badge variant="secondary" className="max-w-full shrink-0 whitespace-nowrap">
                        <span className="truncate">{typeLabel(meta.data, t.type)}</span>
                      </Badge>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => setPreview(t)}>
                        Preview
                      </Button>
                      <Button size="sm" onClick={() => onPick(t)}>
                        Use
                      </Button>
                    </div>
                  </div>
                </article>
              </li>
            ))}
      </ul>

      {preview ? <PreviewDialog template={preview} onClose={() => setPreview(null)} onUse={() => onPick(preview)} /> : null}
    </div>
  );
}

function PreviewDialog({ template, onClose, onUse }: { template: EmailTemplate; onClose: () => void; onUse: () => void }) {
  const [width, setWidth] = useState<"desktop" | "mobile">("desktop");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto whitespace-normal">
        <DialogHeader>
          <DialogTitle className="truncate" title={template.name}>
            {template.name}
          </DialogTitle>
          <DialogDescription className="line-clamp-2">{template.summary}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div role="group" aria-label="Preview width" className="flex gap-2">
            <Button type="button" size="sm" variant={width === "desktop" ? "default" : "outline"} aria-pressed={width === "desktop"} onClick={() => setWidth("desktop")}>
              <Monitor className="mr-2 h-4 w-4" aria-hidden="true" /> Desktop
            </Button>
            <Button type="button" size="sm" variant={width === "mobile" ? "default" : "outline"} aria-pressed={width === "mobile"} onClick={() => setWidth("mobile")}>
              <Smartphone className="mr-2 h-4 w-4" aria-hidden="true" /> Mobile
            </Button>
          </div>
        </div>
        <div className="rounded-md border border-border bg-secondary/40 p-2">
          <iframe
            title={`${template.name} preview`}
            sandbox=""
            srcDoc={template.html}
            className={cn("mx-auto block h-[60vh] max-w-full border-0 bg-white", width === "mobile" ? "w-[375px]" : "w-[640px]")}
          />
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={onUse}>Use template</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
