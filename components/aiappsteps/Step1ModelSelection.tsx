"use client";
import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  Box,
  Eye,
  ImageIcon,
  Music,
  Search,
  Video,
  Zap,
  ExternalLink,
} from "lucide-react";
import NextImage from "next/image";
import Link from "next/link";
import { Label } from "@/components/ui/label";

const APP_TYPES = [
  { value: "text", label: "Text", Icon: Box },
  { value: "image", label: "Image", Icon: ImageIcon },
  { value: "audio", label: "Audio", Icon: Music },
  { value: "video", label: "Video", Icon: Video },
  { value: "vision", label: "Vision", Icon: Eye },
];

interface Model {
  id: string;
  name: string;
  type: string;
  description?: string;
  cost: number;
  // Text / vision
  inputTokenRate?: number;
  outputTokenRate?: number;
  // Image
  baseImageRate?: number;
  baseResolution?: string;
  // Audio / video
  costPerSecond?: number;
  imageinput?: boolean;
  imageinputopt?: boolean;
  videoinput?: boolean;
  videoinputopt?: boolean;
  settings?: any[];
  systemprompt?: boolean;
  enablePrompt?: boolean;
  negativeprompt?: boolean;
  modelImage?: string;
  slug?: string;
  mediaCapabilities?: {
    image?: {
      acceptsInput?: boolean;
      optional?: boolean;
      multipleImages?: boolean;
      maxInputImages?: number;
      startFrame?: boolean;
      endFrame?: boolean;
    };
    video?: {
      acceptsInput?: boolean;
      optional?: boolean;
      multipleVideos?: boolean;
      maxInputVideos?: number;
    };
    audio?: {
      acceptsInput?: boolean;
      optional?: boolean;
      multipleAudios?: boolean;
      maxInputAudios?: number;
    };
    file?: {
      acceptsInput?: boolean;
      optional?: boolean;
      multipleFiles?: boolean;
      maxInputFiles?: number;
    };
  };
}

interface Props {
  formData: { type: string; model: string; modelName: string };
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  models: Model[];
  onValidationChange: (valid: boolean) => void;
  hasAttemptedSubmit?: boolean;
}

// Mirror of getPriceLabel() used in imagemodelpage / videomodelpage / audiomodelpage.
// All fields are coerced with Number() because the API returns cost as a string ("50.00").
// Token-based models show outputTokenRate (what the user pays per 1K output tokens).
function getPriceLabel(m: Model): string {
  const cost = Number(m.cost ?? 0);
  const cps = Number(m.costPerSecond ?? 0);
  const bir = Number(m.baseImageRate ?? 0);
  const otr = Number(m.outputTokenRate ?? 0);
  const itr = Number(m.inputTokenRate ?? 0);
  const tokenRate = otr || itr;

  if (cost + cps + bir + tokenRate === 0) return "Free";

  if (cps > 0) return `${Number(cps.toFixed(2))} J / second`;
  if (bir > 0) return `${Number(bir.toFixed(2))} J / generation`;
  if (tokenRate > 0) return `${Number(tokenRate.toFixed(4))} J / 1K tokens`;
  return `${Number(cost.toFixed(2))} J / generation`;
}

// Abbreviated unit map — keeps the cost badge short on mobile
const UNIT_SHORT: Record<string, string> = {
  generation: "/gen",
  "1K tokens": "/1K tokens",
  second: "/sec",
};

function CostDisplay({ m }: { m: Model }) {
  const COIN = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`;
  const label = getPriceLabel(m);

  if (label === "Free") {
    return (
      <span className="text-xs font-bold text-status-success bg-status-success/10 border border-status-success/20 px-2 py-0.5 rounded-full whitespace-nowrap">
        Free
      </span>
    );
  }

  // Format: "{number} J / {unit}"
  const parts = label.split(" J / ");
  const num = parts[0];
  const unit = parts[1] || "generation";
  const short = UNIT_SHORT[unit] || `/${unit}`;

  return (
    <span className="flex items-center gap-0.5 text-status-warning flex-shrink-0">
      <NextImage
        src={COIN}
        alt="J"
        width={11}
        height={11}
        className="-rotate-45 flex-shrink-0"
      />
      <span className="text-xs font-bold tabular-nums">{num}</span>
      <span className="text-[10px] font-normal text-muted-foreground whitespace-nowrap">
        {short}
      </span>
    </span>
  );
}

const Step1ModelSelection: React.FC<Props> = ({
  formData,
  setFormData,
  models,
  onValidationChange,
  hasAttemptedSubmit,
}) => {
  const [search, setSearch] = useState("");

  const compatible = models.filter((m) => m.type === formData.type);
  const filtered = search
    ? compatible.filter(
        (m) =>
          m.name.toLowerCase().includes(search.toLowerCase()) ||
          (m.description || "").toLowerCase().includes(search.toLowerCase()),
      )
    : compatible;

  useEffect(() => {
    onValidationChange(!!formData.type && !!formData.model);
  }, [formData.type, formData.model, onValidationChange]);

  const pickType = (v: string) => {
    setFormData((p: any) => ({
      ...p,
      type: v,
      modelType: v,
      model: "",
      modelName: "",
    }));
    setSearch("");
  };

  const pickModel = (m: Model) => {
    // Seed formData.settings with the model's schema defaults so duration-based
    // cost previews are accurate even before the user touches any slider.
    const defaultSettings: Record<string, any> = {};
    if (Array.isArray(m.settings)) {
      m.settings.forEach((s: any) => {
        if (!s.name) return;
        // Payload stores the default in a type-specific field — reading `defaultValue`
        // unconditionally picks up a stale numeric value for select/string settings
        // (e.g. a leftover `0` from when the setting was still type "integer"),
        // which then gets sent to the provider as an integer where a string is expected.
        const val =
          s.type === "boolean"
            ? (s.defaultValueBoolean ?? s.defaultValue)
            : s.type === "select" || s.type === "string"
              ? (s.defaultValueString ?? s.defaultValue)
              : s.defaultValue;
        if (val !== undefined && val !== null) {
          defaultSettings[s.name] = val;
        }
      });
    }

    setFormData((p: any) => ({
      ...p,
      model: m.id,
      modelName: m.name,
      totalCost: m.cost,
      // Pass all pricing fields so TestRunPanel can choose the right purchase endpoint
      costPerSecond: Number(m.costPerSecond ?? 0),
      baseImageRate: Number(m.baseImageRate ?? 0),
      inputTokenRate: Number(m.inputTokenRate ?? 0),
      outputTokenRate: Number(m.outputTokenRate ?? 0),
      mediaCapabilities: {
        image: {
          acceptsInput: !!(
            m.mediaCapabilities?.image?.acceptsInput ||
            m.mediaCapabilities?.image?.multipleImages ||
            m.mediaCapabilities?.image?.startFrame ||
            m.mediaCapabilities?.image?.endFrame
          ),
          optional: !!m.mediaCapabilities?.image?.optional,
          multipleImages: false,
          maxInputImages: m.mediaCapabilities?.image?.maxInputImages || 2,
          startFrame: false,
          endFrame: false,
        },
        video: {
          acceptsInput: !!(
            m.mediaCapabilities?.video?.acceptsInput ||
            m.mediaCapabilities?.video?.multipleVideos
          ),
          optional: !!m.mediaCapabilities?.video?.optional,
          multipleVideos: false,
        },
        audio: {
          acceptsInput: !!(
            m.mediaCapabilities?.audio?.acceptsInput ||
            m.mediaCapabilities?.audio?.multipleAudios
          ),
          optional: !!m.mediaCapabilities?.audio?.optional,
          multipleAudios: false,
        },
        file: {
          acceptsInput: !!(
            m.mediaCapabilities?.file?.acceptsInput ||
            m.mediaCapabilities?.file?.multipleFiles
          ),
          optional: !!m.mediaCapabilities?.file?.optional,
          multipleFiles: false,
        },
      },
      settings: defaultSettings,
    }));
  };

  const showError = hasAttemptedSubmit && (!formData.type || !formData.model);

  return (
    <div className="space-y-5">
      {/* ── Type pills ── */}
      <div className="space-y-2 flex flex-col gap-1 w-full min-w-0">
        <Label className="text-sm font-semibold text-foreground">
          Output Type <span className="text-destructive">*</span>
        </Label>
        <div className="flex flex-wrap gap-2">
          {APP_TYPES.map(({ value, label, Icon }) => {
            const active = formData.type === value;
            return (
              <button
                key={value}
                onClick={() => pickType(value)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border transition-all duration-150 ${
                  active
                    ? "bg-primary text-primary-foreground border-primary shadow-[0_0_20px_hsl(var(--primary)_/_0.35)]"
                    : "bg-background border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── No type selected — placeholder ── */}
      {!formData.type && (
        <div className="flex flex-col items-center justify-center gap-3 py-16 rounded-2xl border border-dashed border-border bg-secondary/5 text-center">
          <div className="w-11 h-11 rounded-2xl bg-secondary/60 border border-border flex items-center justify-center">
            <Zap className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground mb-1">
              Choose a type to see available models
            </p>
            <p className="text-xs text-muted-foreground">
              Text, image, audio, video, or vision.
            </p>
          </div>
        </div>
      )}

      {/* ── Model list ── */}
      {formData.type && (
        <div className="space-y-3">
          {/* Header row */}
          <div className="flex items-center justify-between gap-3">
            <Label className="text-sm font-semibold text-foreground">
              {models.length === 0
                ? "Loading Models…"
                : `${compatible.length} Model${compatible.length !== 1 ? "s" : ""} Available`}
            </Label>
            {compatible.length > 3 && (
              <div className="relative w-40">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search…"
                  className="w-full h-7 pl-7 pr-2.5 rounded-lg border border-border bg-background text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-muted-foreground transition-colors shadow-sm"
                />
              </div>
            )}
          </div>

          {/* List */}
          {filtered.length === 0 ? (
            <div className="py-10 rounded-xl border border-dashed border-border text-center">
              <p className="text-sm text-muted-foreground">
                No models match "{search}"
              </p>
            </div>
          ) : (
            <div
              className="rounded-xl border border-border bg-card overflow-hidden overflow-y-auto no-scrollbar"
              style={{ maxHeight: "360px" }}
            >
              {filtered.map((m, idx) => {
                const active = formData.model === m.id;
                const last = idx === filtered.length - 1;

                return (
                  <button
                    key={m.id}
                    onClick={() => pickModel(m)}
                    className={`w-full flex items-center gap-2.5 sm:gap-3.5 sm:px-4 py-3 sm:py-3.5 text-left transition-all duration-150 min-w-0 ${
                      !last ? "border-b border-border/60" : ""
                    } ${active ? "bg-primary/8" : "hover:bg-secondary/40"}`}
                  >
                    {/* Radio */}
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                        active ? "border-primary" : "border-border"
                      }`}
                    >
                      {active && (
                        <div className="w-2 h-2 rounded-full bg-primary" />
                      )}
                    </div>

                    {/* Model image — hidden on very small screens to save space */}
                    {m.modelImage && (
                      <div className="hidden xs:block w-8 h-8 rounded-lg overflow-hidden border border-border flex-shrink-0">
                        <NextImage
                          src={m.modelImage}
                          alt={m.name}
                          width={32}
                          height={32}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    {/* Name + description — flex-1 min-w-0 ensures text truncates, never stretches */}
                    <div className="flex-1 min-w-0 overflow-hidden">
                      <p
                        className={`text-sm font-semibold leading-tight truncate ${active ? "text-primary" : "text-foreground"}`}
                      >
                        {m.name}
                      </p>
                      {m.description && (
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          {m.description}
                        </p>
                      )}
                    </div>

                    {/* Cost — compact badge, never wraps */}
                    <div className="flex items-center gap-1.5 flex-shrink-0 ml-auto pl-1">
                      <CostDisplay m={m} />
                      <Link
                        href={`/generate/${m.type}/${m.slug || m.name}`}
                        target="_blank"
                        onClick={(e) => e.stopPropagation()}
                        className="text-muted-foreground hover:text-muted-foreground transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Validation error ── */}
      {showError && (
        <p className="flex items-center gap-1.5 text-xs text-destructive">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
          {!formData.type
            ? "Select an application type."
            : "Select a model to continue."}
        </p>
      )}
    </div>
  );
};

export default Step1ModelSelection;
