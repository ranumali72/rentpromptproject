"use client";
import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImageIcon,
  Loader2,
  Music,
  Video,
  Zap,
} from "lucide-react";
import { useUser } from "@/app/context/UserContext";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { track } from "@/lib/analytics";
import ConfirmationModal from "@/components/ui/dashboard/confirmdelete";
import Step1ModelSelection from "./Step1ModelSelection";
import Step2PromptConfig from "./Step2PromptConfig";
import Step3AppDetails from "./Step3AppDetails";
import TestRunPanel from "./TestRunPanel";
import NextImage from "next/image";

// ── Types ──────────────────────────────────────────────────────────────────────
interface AiAppFormData {
  type: string;
  modelType: string;
  model: string;
  modelName: string;
  totalCost: number;
  costPerSecond: number;
  baseImageRate: number;
  inputTokenRate: number;
  outputTokenRate: number;
  systemprompt: string;
  prompt: string;
  negativeprompt: string;
  settings: Record<string, any>;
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
  promptVariables: any[];
  systemVariables: any[];
  negativeVariables: any[];
  name: string;
  description: string;
  price: number;
  images: any[];
  imageString: string[];
  category: string;
  categoryValue: string;
  tags: any[];
  getprompt: boolean;
  promptcost: number;
  needsApproval: boolean;
  rappCreateType: string;
  key: string;
  status: string;
  image?: string;
  video?: string;
  creator: string;
  slug?: string;
  id?: string;
}

const EMPTY = (userId = "", type = "private"): AiAppFormData => ({
  type: "",
  modelType: "",
  model: "",
  modelName: "",
  totalCost: 0,
  costPerSecond: 0,
  baseImageRate: 0,
  inputTokenRate: 0,
  outputTokenRate: 0,
  systemprompt: "",
  prompt: "",
  negativeprompt: "",
  settings: {},
  mediaCapabilities: {
    image: {
      acceptsInput: false,
      optional: false,
      multipleImages: false,
      startFrame: false,
      endFrame: false,
    },
    video: { acceptsInput: false, optional: false, multipleVideos: false },
    audio: { acceptsInput: false, optional: false, multipleAudios: false },
    file: { acceptsInput: false, optional: false, multipleFiles: false },
  },
  promptVariables: [],
  systemVariables: [],
  negativeVariables: [],
  name: "",
  description: "",
  price: 0,
  images: [],
  imageString: [],
  category: "",
  categoryValue: "",
  tags: [],
  getprompt: false,
  promptcost: 0,
  needsApproval: false,
  rappCreateType: type,
  key: "test",
  status: "pending",
  creator: userId,
});

const BACKEND = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;

// Payload CMS adds an `id` field to array items when stored in MongoDB.
// The VariableEditor uses `identifier` for keys and updates — ensure both exist.
function normalizeVars(vars: any[] | undefined, prefix: string): any[] {
  if (!Array.isArray(vars)) return [];
  return vars.map((v, i) => ({
    ...v,
    identifier: v.identifier || v.id || `${prefix}-loaded-${i}-${Date.now()}`,
  }));
}

// ── "How it works" right-panel placeholder ─────────────────────────────────────
function HowItWorks() {
  const steps = [
    {
      n: "01",
      label: "Pick a model type",
      sub: "Text, Image, Audio, Video, or Vision.",
    },
    {
      n: "02",
      label: "Choose your model",
      sub: "Select from available AI models.",
    },
    {
      n: "03",
      label: "Write your prompts",
      sub: "System prompt, user prompt, variables.",
    },
    {
      n: "04",
      label: "Test it live",
      sub: "Generate output before publishing.",
    },
    {
      n: "05",
      label: "Add details & ship",
      sub: "Title, thumbnail, category, price.",
    },
  ];
  return (
    <div className="flex-1 flex flex-col justify-center px-2 py-6 select-none">
      <div className="relative mb-10 flex justify-center">
        <div className="w-16 h-16 rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-[0_0_60px_hsl(var(--primary)_/_0.15)]">
          <Zap className="w-8 h-8 text-primary" />
        </div>
      </div>
      <p className="text-center text-xs font-black tracking-widest uppercase text-muted-foreground mb-8">
        How it works
      </p>
      <div className="space-y-0 max-w-xs mx-auto w-full">
        {steps.map(({ n, label, sub }, i) => (
          <div key={n} className="flex items-start gap-4">
            <div className="flex flex-col items-center flex-shrink-0">
              <div className="w-7 h-7 rounded-lg bg-secondary border border-border flex items-center justify-center">
                <span className="text-[10px] font-black text-muted-foreground">
                  {n}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className="w-px flex-1 min-h-[20px] mt-1.5 bg-border/40" />
              )}
            </div>
            <div className="pt-0.5 pb-5">
              <p className="text-sm font-semibold text-foreground/80">
                {label}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Model cost calculation — single source of truth ─────────────────────────────
// Shared by both the live preview card (below) AND handleSubmit's persisted
// `totalCost`, so the number shown to the creator while building the app is
// exactly the number saved to the DB and shown to buyers on the marketplace.
//
// The flat-rate fallback branch (neither per-second nor a fixed baseImageRate —
// i.e. a "fixed pricing" model per Models.ts's own admin copy) MUST read the
// model's live `cost` field from `selectedModel`, never from
// `formData.totalCost` — that field is also where we write the *computed,
// already-multiplied* total back out in handleSubmit, and reloading an
// existing app for editing repopulates `formData.totalCost` from that saved
// value. Reusing it as an input to this same calculation would compound the
// output-count multiplier every time the app is re-saved.
function calculateBaseModelCost(
  formData: Pick<AiAppFormData, "costPerSecond" | "baseImageRate" | "settings">,
  selectedModel: any,
): number {
  const isPerSecond = Number(formData.costPerSecond || 0) > 0;
  const hasBir = Number(formData.baseImageRate || 0) > 0;
  const duration = Number(
    formData.settings?.duration || formData.settings?.seconds_total || 5,
  );
  if (isPerSecond) return Number(formData.costPerSecond) * duration;
  if (hasBir) return Number(formData.baseImageRate);
  return Number(selectedModel?.cost ?? 0);
}

// Generic multi-output multiplier for image models — mirrors the same
// synonym chain the backend already reads (runModelHandler.ts,
// chargeGeneration.ts) so this stays correct for any current or future model
// that exposes one of these setting names, without hardcoding to a specific
// model. Same idea as the duration multiplier above, just for "how many
// images" instead of "how many seconds".
function calculateRequestedOutputCount(
  formData: Pick<AiAppFormData, "type" | "settings">,
): number {
  if (formData.type !== "image") return 1;
  return Math.max(
    1,
    Number(
      formData.settings?.max_images ??
        formData.settings?.num_images ??
        formData.settings?.numOutputs ??
        formData.settings?.n ??
        formData.settings?.number_of_images ??
        1,
    ) || 1,
  );
}

function calculateDisplayModelCost(
  formData: Pick<
    AiAppFormData,
    "type" | "costPerSecond" | "baseImageRate" | "settings"
  >,
  selectedModel: any,
): number {
  return (
    calculateBaseModelCost(formData, selectedModel) *
    calculateRequestedOutputCount(formData)
  );
}

// ── App Card Preview (step 2 right panel) ──────────────────────────────────────
function AppCardPreview({
  formData,
  selectedModel,
}: {
  formData: AiAppFormData;
  selectedModel: any;
}) {
  const [imgIdx, setImgIdx] = useState(0);
  const imgs = formData.imageString || [];
  useEffect(() => {
    if (imgIdx >= imgs.length) setImgIdx(0);
  }, [imgs.length]);

  const typeIcons: Record<string, React.ReactNode> = {
    text: <Box className="w-3.5 h-3.5" />,
    image: <ImageIcon className="w-3.5 h-3.5" />,
    audio: <Music className="w-3.5 h-3.5" />,
    video: <Video className="w-3.5 h-3.5" />,
    vision: <Eye className="w-3.5 h-3.5" />,
  };
  const checks = [
    Boolean(formData.model),
    Boolean(formData.prompt.trim() || formData.systemprompt.trim()),
    Boolean(formData.name.trim()),
    Boolean(formData.description.trim()),
    Boolean(imgs.length),
  ];
  const pct = Math.round((checks.filter(Boolean).length / checks.length) * 100);

  // Commission is already baked into model rate fields by the backend.
  // Frontend just multiplies/reads the fields directly.
  const displayModelCost = calculateDisplayModelCost(formData, selectedModel);

  if (!formData.name && !imgs.length) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[260px] gap-5 rounded-2xl border border-dashed border-border bg-secondary/5 p-8 text-center">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
          <Zap className="w-5 h-5 text-primary" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground mb-1">
            App preview
          </p>
          <p className="text-xs text-muted-foreground">
            Fill in the details to see your card.
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-lg shadow-black/20">
        <div className="relative w-full aspect-video bg-secondary/40 overflow-hidden">
          {imgs.length > 0 ? (
            <>
              <NextImage
                src={imgs[imgIdx]}
                alt="preview"
                fill
                className="object-cover"
              />
              {imgs.length > 1 && (
                <>
                  <div className="absolute inset-0 flex items-center justify-between p-2 pointer-events-none z-10">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setImgIdx((i) => (i === 0 ? imgs.length - 1 : i - 1));
                      }}
                      className="w-7 h-7 rounded-full bg-background/50 backdrop-blur-md flex items-center justify-center text-foreground pointer-events-auto hover:bg-background/80 transition-colors shadow-sm"
                    >
                      <ChevronLeft className="w-4 h-4 -ml-0.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setImgIdx((i) => (i === imgs.length - 1 ? 0 : i + 1));
                      }}
                      className="w-7 h-7 rounded-full bg-background/50 backdrop-blur-md flex items-center justify-center text-foreground pointer-events-auto hover:bg-background/80 transition-colors shadow-sm"
                    >
                      <ChevronRight className="w-4 h-4 -mr-0.5" />
                    </button>
                  </div>
                  <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5 bg-background/60 px-3 py-1.5 rounded-full backdrop-blur-md z-10 shadow-sm border border-foreground/10">
                    {imgs.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setImgIdx(i);
                        }}
                        className={`h-1.5 rounded-full transition-all ${i === imgIdx ? "w-5 bg-foreground shadow-sm" : "w-1.5 bg-foreground/40 hover:bg-foreground/60"}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <ImageIcon className="w-10 h-10 text-muted-foreground stroke-[1]" />
            </div>
          )}
        </div>
        <div className=" pt-4 md:p-4">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[11px] font-bold capitalize">
              {typeIcons[formData.type] || <Box className="w-3.5 h-3.5" />}{" "}
              {formData.type}
            </span>
            {formData.modelName && (
              <span className="px-2.5 py-1 rounded-full bg-secondary border border-border text-[11px] font-medium text-muted-foreground truncate max-w-[140px]">
                {formData.modelName}
              </span>
            )}
            <span className="ml-auto flex items-center gap-1 px-2 py-0.5 rounded-full border border-border/60 text-[10px] font-medium text-muted-foreground">
              <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />{" "}
              Draft
            </span>
          </div>
          <div className="w-full min-w-0 flex flex-col">
            {formData.name ? (
              <div className="text-base font-bold text-foreground leading-snug mb-2 w-full break-all whitespace-pre-wrap">
                {formData.name}
              </div>
            ) : (
              <div className="h-5 w-3/4 bg-muted/30 rounded-lg mb-2 animate-pulse" />
            )}
            {formData.description ? (
              <div className="text-sm text-muted-foreground leading-relaxed mb-4 w-full break-all whitespace-pre-wrap">
                {formData.description}
              </div>
            ) : (
              <div className="space-y-1.5 mb-4">
                <div className="h-3.5 w-full bg-muted/20 rounded animate-pulse" />
                <div className="h-3.5 w-5/6 bg-muted/20 rounded animate-pulse" />
              </div>
            )}
          </div>
          <div className="mt-4 rounded-xl border border-border/50 bg-secondary/20 p-4 relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Subtle gradient glow in the background */}
            <div className="absolute -inset-10 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-40 blur-xl pointer-events-none" />

            <div className="relative flex items-center gap-4 flex-wrap">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                  App Cost
                </span>
                <div className="flex items-center gap-1.5">
                  <NextImage
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="J"
                    width={12}
                    height={12}
                    className="-rotate-45 opacity-80"
                  />
                  <span className="text-sm font-semibold text-foreground">
                    {formData.price > 0
                      ? formData.price.toLocaleString()
                      : "Free"}
                  </span>
                </div>
              </div>

              <div className="w-px h-7 bg-border/60 hidden sm:block" />

              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                  Model Cost
                </span>
                <div className="flex items-center gap-1.5">
                  <NextImage
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="J"
                    width={12}
                    height={12}
                    className="-rotate-45 opacity-80"
                  />
                  <span className="text-sm font-semibold text-foreground">
                    {displayModelCost > 0
                      ? displayModelCost.toLocaleString(undefined, {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 2,
                        })
                      : "0"}
                  </span>
                </div>
              </div>

              {formData.getprompt && (
                <>
                  <div className="w-px h-7 bg-border/60 hidden sm:block" />
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                      Prompt Cost
                    </span>
                    <div className="flex items-center gap-1.5">
                      <NextImage
                        src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                        alt="J"
                        width={12}
                        height={12}
                        className="-rotate-45 opacity-80"
                      />
                      <span className="text-sm font-semibold text-foreground">
                        {formData.promptcost > 0
                          ? formData.promptcost.toLocaleString()
                          : "Free"}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="relative flex flex-col sm:items-end gap-1 sm:pl-4 sm:border-l border-dashed border-border/60 pt-3 sm:pt-0 border-t sm:border-t-0 w-full sm:w-auto">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Total Per Run
              </span>
              <div className="flex items-center gap-1.5">
                <NextImage
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  alt="J"
                  width={16}
                  height={16}
                  className="-rotate-45 drop-shadow-[0_0_8px_rgba(250,204,21,0.4)]"
                />
                <span className="text-base font-black text-foreground">
                  {(
                    Number(formData.price || 0) + displayModelCost
                  ).toLocaleString(undefined, {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="rounded-xl border border-border/60 bg-secondary/10 px-4 py-3 space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-black tracking-widest uppercase text-muted-foreground">
            Completeness
          </p>
          <span
            className={`text-xs font-bold tabular-nums transition-colors ${pct === 100 ? "text-primary" : "text-muted-foreground"}`}
          >
            {pct}%
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-border/60 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${pct}%`,
              background:
                pct === 100
                  ? "hsl(var(--primary))"
                  : "hsl(var(--primary) / 0.5)",
            }}
          />
        </div>
        {pct === 100 && (
          <p className="text-[11px] font-medium text-emerald-400 flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Ready to publish!
          </p>
        )}
      </div>
    </div>
  );
}

// ── Main Form ──────────────────────────────────────────────────────────────────
export default function CreateAiAppForm() {
  const { user, setUser, isLoadingUser } = useUser() ?? {};
  const { openModal } = useAuthModal();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams?.get("Id") || searchParams?.get("id");

  const [isClient, setIsClient] = useState(false);
  const [step, setStep] = useState(1);
  const [models, setModels] = useState<any[]>([]);
  const [modelsLoading, setModelsLoading] = useState(true);
  const [editLoading, setEditLoading] = useState(!!editId);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [clickedAction, setClickedAction] = useState<
    "draft" | "publish" | null
  >(null);
  const [hasAttemptedNext, setHasAttemptedNext] = useState(false);
  const [cancelModal, setCancelModal] = useState(false);
  const [stepValid, setStepValid] = useState({ 1: false, 2: false });
  const [isUploadingThumbnails, setIsUploadingThumbnails] = useState(false);
  // rappCreateType is chosen by the user in Step 2 — default is public
  const [formData, setFormData] = useState<AiAppFormData>(() =>
    EMPTY(user?.id || "", "public"),
  );

  const FORM_KEY = editId ? `aiAppEditFormData_${editId}` : "aiAppFormData";
  const STEP_KEY = editId ? `aiAppEditFormStep_${editId}` : "aiAppFormStep";

  // Footer/scroll locking is handled by CreateAiAppFormWrapper on mount
  // so it fires before the skeleton even renders.

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isLoadingUser) return;
    if (!user?.id) {
      openModal();
      return;
    }
    (async () => {
      try {
        const r = await fetch(`${BACKEND}/api/models/getAll`, {
          credentials: "include",
        });
        setModels((await r.json()).data || []);
      } catch {
        toast.error("Failed to load models.");
      } finally {
        setModelsLoading(false);
      }
    })();
  }, [user?.id, isLoadingUser]);

  useEffect(() => {
    if (!isClient) return;
    if (editId) {
      fetch(`${BACKEND}/api/privateRapps/getForEdit/${editId}`, {
        credentials: "include",
      })
        .then((r) => r.json())
        .then((d) => {
          if (!d?.success || !d?.data) {
            toast.error("App not found.");
            return;
          }
          const r = d.data;
          // Backend already normalises model→ID, type, category, tags.
          // We only override creator to the current user for safety.
          setFormData((p) => ({
            ...p,
            // Model & prompt (step 1)
            type: r.type || r.modelType || "", // MUST set type for model list to show
            modelType: r.modelType || r.type || "",
            model: typeof r.model === "object" ? r.model?.id : r.model || "", // ensure string
            modelName: r.modelName || "",
            totalCost: Number(r.totalCost ?? 0),
            costPerSecond: Number(r.costPerSecond ?? 0),
            baseImageRate: Number(r.baseImageRate ?? 0),
            inputTokenRate: Number(r.inputTokenRate ?? 0),
            outputTokenRate: Number(r.outputTokenRate ?? 0),
            systemprompt: r.systemprompt || "",
            prompt: r.prompt || "",
            negativeprompt: r.negativeprompt || "",
            settings: r.settings || {},
            // Payload adds `id` to array items — VariableEditor needs `identifier`
            promptVariables: normalizeVars(r.promptVariables, "prompt"),
            systemVariables: normalizeVars(r.systemVariables, "system"),
            negativeVariables: normalizeVars(r.negativeVariables, "negative"),
            mediaCapabilities: r.mediaCapabilities ?? {
              image: {
                acceptsInput: false,
                optional: false,
                multipleImages: false,
                startFrame: false,
                endFrame: false,
              },
              video: {
                acceptsInput: false,
                optional: false,
                multipleVideos: false,
              },
              audio: {
                acceptsInput: false,
                optional: false,
                multipleAudios: false,
              },
              file: {
                acceptsInput: false,
                optional: false,
                multipleFiles: false,
              },
            },
            // App details (step 2)
            name: r.name || "",
            description: r.description || "",
            price: r.price || 0,
            imageString: r.imageString || [],
            images: r.images || [],
            category:
              typeof r.category === "object"
                ? r.category?.id
                : r.category || "",
            categoryValue: r.categoryValue || "",
            tags: r.tags || [],
            getprompt: r.getprompt || false,
            promptcost: r.promptcost || 0,
            // Status
            status: r.status || "pending",
            needsApproval: r.needsApproval ?? false,
            rappCreateType: r.rappCreateType || "",
            // Identity
            creator: user?.id || "",
            id: editId,
            slug: r.slug || "",
          }));
        })
        .catch(() => toast.error("Failed to load app data."))
        .finally(() => setEditLoading(false));
    } else {
      const saved = localStorage.getItem(FORM_KEY);
      const savedStep = localStorage.getItem(STEP_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed.creator && user?.id && parsed.creator !== user.id) {
            localStorage.removeItem(FORM_KEY);
            localStorage.removeItem(STEP_KEY);
          } else {
            setFormData((p) => ({ ...p, ...parsed, creator: user?.id || "" }));
            if (savedStep) setStep(Math.min(parseInt(savedStep, 10) || 1, 2));
          }
        } catch {}
      }
    }
  }, [isClient, editId, user?.id]);

  useEffect(() => {
    if (!isClient || editId) return;
    try {
      localStorage.setItem(
        FORM_KEY,
        JSON.stringify({
          ...formData,
          image: null,
          video: null,
          imageString: [],
          images: (formData.images || []).map((img: any) => ({
            image: img?.image,
            status: img?.status,
          })),
        }),
      );
      localStorage.setItem(STEP_KEY, step.toString());
    } catch {
      toast.error("Storage limit reached.");
    }
  }, [formData, step, isClient, editId]);

  useEffect(() => {
    if (user?.id) setFormData((p) => ({ ...p, creator: user.id }));
  }, [user?.id]);

  // ── Validation — computed directly from formData, never stale ────────────
  const selectedModel = models.find((m) => m.id === formData.model);
  const isSpecial =
    selectedModel?.systemprompt === false &&
    selectedModel?.enablePrompt === false &&
    selectedModel?.negativeprompt === false;
  const modelValid = Boolean(formData.type && formData.model);
  const promptValid = isSpecial || formData.prompt.trim() !== "";

  // Media validity: if model requires an input type AND has alternatives, at least one sub-option must be selected
  const mediaValid = (() => {
    if (!selectedModel?.mediaCapabilities) return true;

    const imgCaps = selectedModel.mediaCapabilities.image;
    const formImgCaps = formData.mediaCapabilities?.image;
    if (imgCaps?.acceptsInput && !imgCaps?.optional) {
      const hasAlts = !!(
        imgCaps.multipleImages ||
        imgCaps.startFrame ||
        imgCaps.endFrame
      );
      if (hasAlts) {
        // Must select single, multi-image OR first_frame — endFrame alone is not sufficient
        const primarySelected = !!(
          formImgCaps?.acceptsInput ||
          formImgCaps?.multipleImages ||
          formImgCaps?.startFrame
        );
        if (!primarySelected) return false;
      }
    }

    const vidCaps = selectedModel.mediaCapabilities.video;
    const formVidCaps = formData.mediaCapabilities?.video;
    if (
      vidCaps?.acceptsInput &&
      !vidCaps?.optional &&
      vidCaps?.multipleVideos
    ) {
      if (!(formVidCaps?.acceptsInput || formVidCaps?.multipleVideos))
        return false;
    }

    const audCaps = selectedModel.mediaCapabilities.audio;
    const formAudCaps = formData.mediaCapabilities?.audio;
    if (
      audCaps?.acceptsInput &&
      !audCaps?.optional &&
      audCaps?.multipleAudios
    ) {
      if (!(formAudCaps?.acceptsInput || formAudCaps?.multipleAudios))
        return false;
    }

    const fileCaps = selectedModel.mediaCapabilities.file;
    const formFileCaps = formData.mediaCapabilities?.file;
    if (
      fileCaps?.acceptsInput &&
      !fileCaps?.optional &&
      fileCaps?.multipleFiles
    ) {
      if (!(formFileCaps?.acceptsInput || formFileCaps?.multipleFiles))
        return false;
    }

    return true;
  })();

  // step1Valid is computed live — Continue button reads this directly, not stepValid[1]
  const step1Valid = modelValid && promptValid && mediaValid;

  // Keep stepValid for step 2 submit check; step 1 uses step1Valid directly
  useEffect(() => {
    setStepValid((p) => ({ ...p, 1: step1Valid }));
  }, [step1Valid]);

  // ── Nav ───────────────────────────────────────────────────────────────────
  const goNext = () => {
    // Use live-computed value — avoids stale stepValid[1] from cascading callbacks
    if (!step1Valid) {
      setHasAttemptedNext(true);
      toast.error("Select a model and configure prompts to continue.");
      return;
    }
    setHasAttemptedNext(false);
    setStep(2);
  };
  const goPrev = () => {
    setHasAttemptedNext(false);
    setStep(1);
  };
  const handleCancel = () => {
    setCancelModal(false);
    localStorage.removeItem(FORM_KEY);
    localStorage.removeItem(STEP_KEY);
    router.push("/dashboard");
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (isPublishing: boolean) => {
    if (!stepValid[2]) {
      setHasAttemptedNext(true);
      toast.error("Please fill all required fields.");
      return;
    }
    setIsSubmitting(true);
    setClickedAction(isPublishing ? "publish" : "draft");
    try {
      // Images are now pre-uploaded in Step3AppDetails, so we just map formData.images
      const finalImages = (formData.images || []).map((imgObj: any) => {
        let imgVal = imgObj.image;
        if (typeof imgVal === "object" && imgVal?.id) return { image: imgVal.id };
        if (typeof imgVal === "string") return { image: imgVal };
        return { image: imgVal };
      }).filter((img: any) => img.image);

      const payload: Record<string, any> = {
        type: formData.type,
        modelType: formData.type,
        model: formData.model,
        systemprompt: formData.systemprompt,
        prompt: formData.prompt,
        negativeprompt: formData.negativeprompt,
        status: "pending",
        mediaCapabilities: formData.mediaCapabilities ?? {
          image: {
            acceptsInput: false,
            optional: false,
            multipleImages: false,
            startFrame: false,
            endFrame: false,
          },
          video: {
            acceptsInput: false,
            optional: false,
            multipleVideos: false,
          },
          audio: {
            acceptsInput: false,
            optional: false,
            multipleAudios: false,
          },
          file: { acceptsInput: false, optional: false, multipleFiles: false },
        },
        settings: formData.settings,
        promptVariables: formData.promptVariables,
        systemVariables: formData.systemVariables,
        negativeVariables: formData.negativeVariables,
        name: formData.name,
        description: formData.description,
        price: formData.price,
        // Same calculation as the live preview card (calculateDisplayModelCost)
        // — sourced from the model's live rate + current settings, never from
        // formData.totalCost itself, so re-editing an already-published app
        // doesn't compound the output-count multiplier on every save.
        totalCost:
          formData.price > 0
            ? Number(formData.price) +
              calculateDisplayModelCost(formData, selectedModel)
            : calculateDisplayModelCost(formData, selectedModel),
        images: finalImages,
        category: formData.category || null,
        tags: (formData.tags || [])
          .map((t: any) => (typeof t === "object" ? t.id : t))
          .filter(Boolean),
        getprompt: formData.getprompt,
        promptcost: formData.promptcost,
        creator: user?.id || formData.creator || null,
        key: "test",
        needsApproval: isPublishing,
        rappCreateType: formData.rappCreateType,
        priceapplicable: formData.price > 0,
      };
      // Edit: PATCH to the correct collection (public rapps live in `rapps`, not `privateRapps`)
      // Create: POST to the dedicated create endpoints (handle base64 image upload server-side)
      const isPublicApp = formData.rappCreateType === "public";
      const url = editId
        ? isPublicApp
          ? `${BACKEND}/api/rapps/${editId}?depth=0`
          : `${BACKEND}/api/privateRapps/${editId}?depth=0`
        : isPublicApp
          ? `${BACKEND}/api/rapps/create`
          : `${BACKEND}/api/privateRapps/create`;
      const method = editId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const resData = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(resData?.message || resData?.error || "Failed.");
      }
      toast.success(
        editId
          ? "Updated!"
          : isPublishing
            ? "Submitted for review!"
            : "Draft saved!",
      );
      localStorage.removeItem(FORM_KEY);
      localStorage.removeItem(STEP_KEY);
      try {
        const r = await fetch(`${BACKEND}/api/users/meapi`, {
          credentials: "include",
        });
        if (r.ok && setUser) {
          const d = await r.json();
          setUser(d.data ?? d);
        }
      } catch {}
      const appId = resData?.data?.id || resData?.doc?.id || editId;
      track(isPublishing ? "AI_APP_PUBLISHED" : "AI_APP_DRAFT_SAVED", {
        app_id: appId,
        is_update: !!editId,
        app_type: formData.rappCreateType,
      });
      router.push(
        appId ? `/dashboard/ai-app/result?id=${appId}` : "/dashboard/ai-app",
      );
    } catch (err: any) {
      toast.error(err.message || "An error occurred.");
    } finally {
      setIsSubmitting(false);
      setClickedAction(null);
    }
  };

  // ── Loading skeleton ──────────────────────────────────────────────────────
  // In edit mode skip the skeleton once we have a client — form data is already loaded
  // and we can render immediately. Models arriving later just populates the model list.
  const showSkeleton =
    !isClient || isLoadingUser || modelsLoading || editLoading;
  if (showSkeleton) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden animate-pulse">
        {/* Progress line skeleton */}
        <div className="h-0.5 bg-secondary flex-shrink-0" />

        {/* Two-panel grid */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-border/40 overflow-hidden">
          {/* Left — form fields */}
          <div className="px-6 pt-7 space-y-6 overflow-hidden">
            {/* Type pills */}
            <div className="space-y-2">
              <div className="h-3 w-20 rounded bg-secondary/60" />
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-9 flex-1 rounded-xl bg-secondary" />
                ))}
              </div>
            </div>
            {/* Model list placeholder */}
            <div className="space-y-2">
              <div className="h-3 w-32 rounded bg-secondary/50" />
              <div className="rounded-xl border border-border overflow-hidden">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3.5 px-4 py-3.5 border-b border-border/60 last:border-0"
                  >
                    <div className="w-4 h-4 rounded-full border-2 border-border flex-shrink-0" />
                    <div className="w-8 h-8 rounded-lg bg-secondary flex-shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3.5 w-32 rounded bg-secondary" />
                      <div className="h-2.5 w-48 rounded bg-secondary/60" />
                    </div>
                    <div className="h-3.5 w-14 rounded bg-secondary/60 flex-shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right — test run panel skeleton */}
          <div className="hidden lg:flex flex-col overflow-hidden bg-[hsl(var(--secondary)_/_0.04)]">
            {/* Panel header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/60 flex-shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-secondary" />
                <div className="h-3 w-16 rounded bg-secondary" />
              </div>
            </div>
            {/* Empty state area */}
            <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6">
              <div className="w-12 h-12 rounded-2xl bg-secondary border border-border" />
              <div className="space-y-2 text-center">
                <div className="h-3.5 w-32 rounded bg-secondary mx-auto" />
                <div className="h-2.5 w-48 rounded bg-secondary/60 mx-auto" />
                <div className="h-2.5 w-40 rounded bg-secondary/60 mx-auto" />
              </div>
            </div>
            {/* Generate button skeleton */}
            <div className="px-4 py-3.5 border-t border-border/60 flex-shrink-0">
              <div className="h-10 w-full rounded-xl bg-secondary" />
            </div>
          </div>
        </div>

        {/* Action bar skeleton */}
        <div className="hidden lg:flex items-center justify-between gap-3 border-t border-border/60 px-6 py-3.5 flex-shrink-0">
          <div className="h-8 w-16 rounded-lg bg-secondary/40" />
          <div className="h-9 w-28 rounded-xl bg-secondary" />
        </div>
      </div>
    );
  }

  // Inlined below — do NOT wrap in a component defined inside render.
  // Components defined inside render functions get a new type ref on every
  // re-render, causing React to unmount/remount them. That breaks click
  // handlers because the DOM element is replaced between mousedown & mouseup.

  return (
    <>
      <div className="w-full flex flex-col flex-1 min-h-0">
        {/* ── Content ── */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <AnimatePresence mode="wait">
            {/* STEP 1 */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 1, x: 0 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="h-full overflow-y-auto no-scrollbar lg:overflow-hidden lg:min-h-0 grid grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-border/40"
              >
                <div className="px-3 md:px-6 pb-6 sm:pb-8 space-y-7 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:no-scrollbar min-w-0">
                  <Step1ModelSelection
                    formData={formData}
                    setFormData={setFormData}
                    models={models}
                    onValidationChange={(v) =>
                      setStepValid((p) => ({ ...p, 1: v && promptValid }))
                    }
                    hasAttemptedSubmit={hasAttemptedNext}
                  />

                  {/* Prompts — appear after model selected */}
                  <AnimatePresence>
                    {formData.model && (
                      <motion.div
                        key="prompts"
                        initial={{ opacity: 1, y: 0 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="flex items-center gap-3 mb-5">
                          <div className="flex-1 h-px bg-border/60" />
                          <span className="text-[10px] font-black tracking-widest uppercase text-muted-foreground">
                            Prompt Configuration
                          </span>
                          <div className="flex-1 h-px bg-border/60" />
                        </div>
                        <Step2PromptConfig
                          formData={formData}
                          setFormData={setFormData}
                          selectedModel={selectedModel}
                          models={models}
                          onValidationChange={(v) =>
                            setStepValid((p) => ({ ...p, 1: modelValid && v }))
                          }
                          hasAttemptedSave={hasAttemptedNext}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Right — test run panel
                    Desktop: always visible in the right column.
                    Mobile:  shown below prompts only when a model is selected
                             (HowItWorks placeholder is desktop-only — no value on mobile). */}
                {formData.model ? (
                  <div className="flex flex-col px-3 md:px-6 pt-0 pb-10 sm:pb-14 lg:pt-0 lg:pb-0 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:no-scrollbar bg-[hsl(var(--secondary)_/_0.04)] min-w-0">
                    {/* Mobile section divider */}
                    <div className="flex flex-shrink-0 items-center gap-3 mb-4 lg:hidden">
                      <div className="flex-1 h-px bg-border/60" />
                      <span className="text-[10px] font-black tracking-widest uppercase text-muted-foreground">
                        Test Run
                      </span>
                      <div className="flex-1 h-px bg-border/60" />
                    </div>
                    <TestRunPanel
                      formData={formData}
                      setFormData={setFormData}
                      selectedModel={selectedModel}
                    />
                  </div>
                ) : (
                  /* No model selected: show "How it works" on desktop only */
                  <div className="hidden lg:flex flex-col overflow-hidden px-6 py-6 bg-[hsl(var(--secondary)_/_0.04)] min-w-0">
                    <HowItWorks />
                  </div>
                )}
              </motion.div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 1, x: 0 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="h-full overflow-y-auto no-scrollbar lg:overflow-hidden lg:min-h-0 grid grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-border/40"
              >
                {/* App details form */}
                <div className="px-3 md:px-6 pt-7 pb-6 lg:pb-8 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:no-scrollbar min-w-0">
                  <Step3AppDetails
                    formData={formData}
                    setFormData={setFormData}
                    onValidationChange={(v) =>
                      setStepValid((p) => ({ ...p, 2: v }))
                    }
                    hasAttemptedSubmit={hasAttemptedNext}
                    isEdit={!!editId}
                    isUploadingThumbnails={isUploadingThumbnails}
                    setIsUploadingThumbnails={setIsUploadingThumbnails}
                  />
                </div>

                {/* App card preview
                    Desktop: right column, always visible.
                    Mobile:  shown below the form with a divider. */}
                <div className="px-3 md:px-6 pb-28 pt-0 lg:pt-7 lg:pb-8 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:no-scrollbar bg-[hsl(var(--secondary)_/_0.04)] min-w-0">
                  {/* Mobile section divider */}
                  <div className="flex items-center gap-3 mb-5 lg:hidden">
                    <div className="flex-1 h-px bg-border/60" />
                    <span className="text-[10px] font-black tracking-widest uppercase text-muted-foreground">
                      Preview
                    </span>
                    <div className="flex-1 h-px bg-border/60" />
                  </div>
                  <AppCardPreview formData={formData} selectedModel={selectedModel} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Desktop action bar — JSX inlined, NOT a sub-component */}
        <div className="hidden lg:flex items-center justify-between gap-3 border-t border-border/60 bg-card/80 backdrop-blur-sm px-6 py-3.5 flex-shrink-0">
          <button
            onClick={() => setCancelModal(true)}
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-secondary/50 flex-shrink-0"
          >
            Cancel
          </button>
          <div className="flex-1 flex items-center justify-center min-w-0 px-2">
            {/* {formData.modelName && (
              <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground/60 truncate max-w-[200px]">
                <span className="w-1.5 h-1.5 rounded-full bg-primary/60 flex-shrink-0" />
                {formData.modelName}
              </span>
            )} */}
            <span className="text-[11px] text-muted-foreground/30 font-medium flex-shrink-0 ml-2">
              {step} / 2
            </span>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {step === 2 && (
              <button
                onClick={goPrev}
                disabled={isSubmitting}
                className="h-9 px-4 rounded-xl text-sm font-semibold bg-secondary text-foreground border border-border hover:bg-secondary/80 transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Back
              </button>
            )}
            {step === 1 ? (
              <button
                onClick={goNext}
                disabled={!step1Valid}
                className="h-9 px-5 rounded-xl text-sm font-bold bg-primary text-primary-foreground transition-all flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none enabled:hover:bg-primary/90 enabled:shadow-[0_0_20px_hsl(var(--primary)_/_0.3)]"
              >
                Continue <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => handleSubmit(false)}
                  disabled={(isSubmitting && clickedAction === "publish") || isUploadingThumbnails}
                  className="h-9 px-4 rounded-xl text-sm font-semibold bg-secondary text-foreground border border-border hover:bg-secondary/80 transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isSubmitting && clickedAction === "draft" ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span className="hidden sm:inline"> Saving…</span>
                    </>
                  ) : editId ? (
                    "Update Draft"
                  ) : (
                    "Save Draft"
                  )}
                </button>
                <button
                  onClick={() => handleSubmit(true)}
                  disabled={(isSubmitting && clickedAction === "draft") || isUploadingThumbnails}
                  className="h-9 px-5 rounded-xl text-sm font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-all flex items-center gap-1.5 shadow-[0_0_20px_hsl(var(--primary)_/_0.3)] disabled:opacity-50"
                >
                  {isSubmitting && clickedAction === "publish" ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span className="hidden sm:inline"> Publishing…</span>
                    </>
                  ) : editId ? (
                    "Update & Publish"
                  ) : (
                    "Publish"
                  )}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile action bar — same JSX, same inlining rule */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[100] flex items-center justify-between gap-2 border-t border-border bg-card/95 backdrop-blur-xl px-4 py-3 safe-area-pb">
          <button
            onClick={() => setCancelModal(true)}
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-secondary/50 flex-shrink-0"
          >
            Cancel
          </button>
          <div className="flex items-center gap-2 flex-shrink-0 ml-auto">
            {step === 2 && (
              <button
                onClick={goPrev}
                disabled={isSubmitting}
                className="h-9 px-3 rounded-xl text-xs font-semibold bg-secondary text-foreground border border-border hover:bg-secondary/80 transition-colors flex items-center gap-1 disabled:opacity-50"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Back
              </button>
            )}
            {step === 1 ? (
              <button
                onClick={goNext}
                disabled={!step1Valid}
                className="h-9 px-5 rounded-xl text-sm font-bold bg-primary text-primary-foreground transition-all flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none enabled:hover:bg-primary/90 enabled:shadow-[0_0_20px_hsl(var(--primary)_/_0.3)]"
              >
                Continue <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => handleSubmit(false)}
                  disabled={(isSubmitting && clickedAction === "publish") || isUploadingThumbnails}
                  className="h-9 px-3 rounded-xl text-xs font-semibold bg-secondary text-foreground border border-border hover:bg-secondary/80 transition-colors flex items-center gap-1 disabled:opacity-50"
                >
                  {isSubmitting && clickedAction === "draft" ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    </>
                  ) : editId ? (
                    "Update Draft"
                  ) : (
                    "Draft"
                  )}
                </button>
                <button
                  onClick={() => handleSubmit(true)}
                  disabled={(isSubmitting && clickedAction === "draft") || isUploadingThumbnails}
                  className="h-9 px-5 rounded-xl text-sm font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-all flex items-center gap-1.5 shadow-[0_0_20px_hsl(var(--primary)_/_0.3)] disabled:opacity-50"
                >
                  {isSubmitting && clickedAction === "publish" ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    </>
                  ) : editId ? (
                    "Update & Publish"
                  ) : (
                    "Publish"
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <ConfirmationModal
        component="aiAppForm"
        isOpen={cancelModal}
        onConfirm={(_e) => handleCancel()}
        onCancel={() => setCancelModal(false)}
        title="Discard changes?"
        message="Your progress will be lost. This cannot be undone."
      />
    </>
  );
}
