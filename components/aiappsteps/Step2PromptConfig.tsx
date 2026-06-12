"use client";
import React, { useCallback, useEffect, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronDown, ChevronUp, AlertCircle, Info, Hash } from "lucide-react";
import RangeSliderInput from "@/components/ui/RangeSliderInput";

interface Variable {
  identifier: string;
  name: string;
  displayName: string;
  description?: string;
  placeholder?: string;
  type: "string" | "number" | "boolean" | "select";
  options?: string[];
  allowMultiple?: boolean;
  value: any;
}

// ── Variable types available ─────────────────────────────────────────────────
const VAR_TYPES: { value: Variable["type"]; label: string }[] = [
  { value: "string", label: "Text" },
  { value: "number", label: "Number" },
  { value: "boolean", label: "Toggle" },
  { value: "select", label: "Select" },
];

// ── Inline variable editor ────────────────────────────────────────────────────
// Shows detected $$vars with editable label, type, and hint.
// Defined OUTSIDE the parent so React never sees a new type on re-render.
interface VarEditorProps {
  variables: Variable[];
  onChange: (updated: Variable[]) => void;
}
const VariableEditor: React.FC<VarEditorProps> = ({ variables, onChange }) => {
  if (variables.length === 0) return null;

  const update = (identifier: string, patch: Partial<Variable>) =>
    onChange(
      variables.map((v) =>
        v.identifier === identifier ? { ...v, ...patch } : v,
      ),
    );

  return (
    <div className="mt-2.5 rounded-xl border border-border overflow-hidden">
      {/* Header — uses CSS vars only, no hardcoded primary tint */}
      <div className="flex items-center gap-2 px-3.5 py-2 bg-secondary/40 border-b border-border">
        <Hash className="w-3 h-3 text-muted-foreground flex-shrink-0" />
        <span className="text-[10px] font-black tracking-widest uppercase text-muted-foreground">
          {variables.length} Variable{variables.length !== 1 ? "s" : ""}{" "}
          Detected
        </span>
        <span className="ml-auto text-[9px] text-muted-foreground">
          Live Test panel
        </span>
      </div>

      {/* Variable rows */}
      <div className="bg-background divide-y divide-border/60">
        {variables.map((v) => (
          <div key={v.identifier} className="px-3.5 py-3 space-y-2">
            {/* Row 1: name chip + type selector */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Variable name — foreground text for readability, subtle secondary bg */}
              <code className="text-[11px] font-mono font-semibold text-foreground bg-secondary border border-border px-2 py-0.5 rounded-md flex-shrink-0">
                {v.name}
              </code>

              <select
                value={v.type}
                onChange={(e) =>
                  update(v.identifier, {
                    type: e.target.value as Variable["type"],
                  })
                }
                className="h-7 px-2 rounded-lg border border-border bg-background text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 cursor-pointer ml-auto"
              >
                {VAR_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Row 2: label + hint inline */}
            <div className="flex gap-2">
              <div className="flex-1 flex items-center gap-1.5 h-7 px-2 rounded-lg border border-border bg-background hover:border-border/80 focus-within:border-primary/50 transition-all">
                <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground flex-shrink-0">
                  Label
                </span>
                <input
                  type="text"
                  value={v.displayName}
                  onChange={(e) =>
                    update(v.identifier, { displayName: e.target.value })
                  }
                  placeholder="Display name"
                  className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none min-w-0"
                />
              </div>
              <div className="flex-1 flex items-center gap-1.5 h-7 px-2 rounded-lg border border-border bg-background hover:border-border/80 focus-within:border-primary/50 transition-all">
                <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground flex-shrink-0">
                  Hint
                </span>
                <input
                  type="text"
                  value={v.placeholder || ""}
                  onChange={(e) =>
                    update(v.identifier, { placeholder: e.target.value })
                  }
                  placeholder={`e.g. Enter ${v.displayName}`}
                  className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none min-w-0"
                />
              </div>
            </div>

            {/* Select options + allowMultiple toggle */}
            {v.type === "select" && (
              <div className="space-y-2 pt-0.5">
                {/* Options list */}
                <div className="flex flex-wrap gap-1.5 items-center">
                  {(v.options || []).map((opt, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-0.5 bg-secondary border border-border rounded-lg pl-2 pr-0.5 h-7"
                    >
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const opts = [...(v.options || [])];
                          opts[i] = e.target.value;
                          update(v.identifier, { options: opts });
                        }}
                        className="bg-transparent text-xs text-foreground focus:outline-none w-20 min-w-[48px]"
                        style={{ width: `${Math.max(48, opt.length * 7.5)}px` }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          update(v.identifier, {
                            options: (v.options || []).filter(
                              (_, j) => j !== i,
                            ),
                          })
                        }
                        className="w-5 h-5 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors rounded-md text-xs flex-shrink-0"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      update(v.identifier, {
                        options: [...(v.options || []), ""],
                      })
                    }
                    className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground border border-dashed border-border hover:border-border/80 rounded-lg transition-all"
                  >
                    + option
                  </button>
                </div>

                {/* Multi-select toggle */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      update(v.identifier, { allowMultiple: !v.allowMultiple })
                    }
                    className={`relative inline-flex h-4 w-7 rounded-full border transition-all flex-shrink-0 ${
                      v.allowMultiple
                        ? "bg-primary border-primary"
                        : "bg-secondary border-border"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform ${v.allowMultiple ? "translate-x-3" : "translate-x-0"}`}
                    />
                  </button>
                  <span className="text-[10px] text-muted-foreground">
                    {v.allowMultiple
                      ? "Multi-select — users can pick multiple options"
                      : "Single select — users pick one option"}
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// ── Single prompt textarea block ──────────────────────────────────────────────
// Defined OUTSIDE the parent so React never sees a new component type on re-render.
// Previously defined inside Step2PromptConfig → caused unmount on every keystroke.
interface PromptAreaProps {
  label: string;
  field: string;
  value: string;
  required?: boolean;
  placeholder: string;
  variables: Variable[];
  onTextChange: (text: string, field: string) => void;
  onVarsChange: (vars: Variable[], varKey: string) => void;
  hasAttemptedSave?: boolean;
}
const VAR_KEY_MAP: Record<string, string> = {
  systemprompt: "systemVariables",
  prompt: "promptVariables",
  negativeprompt: "negativeVariables",
};
const PromptArea: React.FC<PromptAreaProps> = ({
  label,
  field,
  value,
  required,
  placeholder,
  variables,
  onTextChange,
  onVarsChange,
  hasAttemptedSave,
}) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between gap-2">
      <label className="text-sm font-semibold text-foreground flex items-center gap-1.5 flex-shrink-0">
        {label}
        {required && <span className="text-destructive">*</span>}
        {/* Variable count badge — always visible even when textarea is tall */}
        {variables.length > 0 && (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-foreground bg-secondary border border-border px-1.5 py-0.5 rounded-full">
            <Hash className="w-2.5 h-2.5 text-muted-foreground" />
            {variables.length} var{variables.length !== 1 ? "s" : ""}
          </span>
        )}
      </label>
      <span className="text-[10px] text-muted-foreground font-mono flex-shrink-0">
        $$variable
      </span>
    </div>
    {/* Capped height so textarea never pushes variables out of view */}
    <Textarea
      value={value}
      onChange={(e) => {
        // Auto-expand: reset then set to scrollHeight so textarea grows with content
        const el = e.target;
        el.style.height = "auto";
        el.style.height = `${el.scrollHeight}px`;
        onTextChange(e.target.value, field);
      }}
      placeholder={placeholder}
      rows={4}
      className="bg-background border-border focus:ring-2 focus:ring-primary/30 focus:border-primary/50 resize-none text-sm placeholder:text-muted-foreground overflow-hidden"
      style={{ resize: "none" }}
    />
    {hasAttemptedSave && required && !value.trim() && (
      <p className="flex items-center gap-1 text-xs text-destructive">
        <AlertCircle className="w-3 h-3 flex-shrink-0" /> {label} is required.
      </p>
    )}
    {/* Variables are edited in the Live Test panel on the right — no editor here */}
    {variables.length > 0 && (
      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
        <Hash className="w-3 h-3" />
        {variables.length} variable{variables.length !== 1 ? "s" : ""} detected
        — edit labels &amp; types in the Live Test panel →
      </p>
    )}
  </div>
);

// ── Props ─────────────────────────────────────────────────────────────────────
interface Props {
  formData: {
    type: string;
    model: string;
    modelName: string;
    systemprompt: string;
    prompt: string;
    negativeprompt: string;
    mediaCapabilities?: {
      image?: {
        acceptsInput?: boolean;
        optional?: boolean;
        multipleImages?: boolean;
        startFrame?: boolean;
        endFrame?: boolean;
      };
      video?: { acceptsInput?: boolean; optional?: boolean };
      audio?: { acceptsInput?: boolean; optional?: boolean };
    };
    settings: Record<string, any>;
    promptVariables: Variable[];
    systemVariables: Variable[];
    negativeVariables: Variable[];
  };
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  selectedModel: any;
  models: any[];
  onValidationChange: (valid: boolean) => void;
  hasAttemptedSave?: boolean;
}

const VARIABLE_RE = /\$\$[a-zA-Z_]\w*/g;

// ── Main component ─────────────────────────────────────────────────────────────
const Step2PromptConfig: React.FC<Props> = ({
  formData,
  setFormData,
  selectedModel,
  models,
  onValidationChange,
  hasAttemptedSave,
}) => {
  const [settingsOpen, setSettingsOpen] = useState(false);

  const isSpecial =
    selectedModel?.systemprompt === false &&
    selectedModel?.enablePrompt === false &&
    selectedModel?.negativeprompt === false;

  useEffect(() => {
    onValidationChange(isSpecial || formData.prompt.trim() !== "");
  }, [formData.prompt, isSpecial, onValidationChange]);

  // Stable callback — updating a prompt field and syncing its $$variables
  const handleTextChange = useCallback(
    (text: string, field: string) => {
      setFormData((prev: any) => ({ ...prev, [field]: text }));

      const matches = new Set(text.match(VARIABLE_RE) || []);
      setFormData((prev: any) => {
        const keyMap: Record<string, string> = {
          systemprompt: "systemVariables",
          prompt: "promptVariables",
          negativeprompt: "negativeVariables",
        };
        const varKey = keyMap[field];
        if (!varKey) return prev;
        const existing: Variable[] = prev[varKey] || [];
        const retained = existing.filter((v) => matches.has(v.name));
        const newVars = Array.from(matches)
          .filter((n) => !retained.some((v) => v.name === n))
          .map((n) => {
            const clean = (n as string)
              .replace(/^\$\$/, "")
              .replace(/_/g, " ")
              .replace(/\b\w/g, (c) => c.toUpperCase());
            return {
              identifier: `${field}-${Date.now()}-${Math.random()}`,
              name: n as string,
              displayName: clean,
              description: `Please provide the ${clean.toLowerCase()}`,
              placeholder: `e.g. Enter ${clean}`,
              type: "string" as const,
              allowMultiple: false,
              options: [],
              value: "",
            };
          });
        return { ...prev, [varKey]: [...retained, ...newVars] };
      });
    },
    [setFormData],
  );

  // Stable callback — updating variable metadata (display name, type, etc.)
  const handleVarsChange = useCallback(
    (vars: Variable[], varKey: string) => {
      if (!varKey) return;
      setFormData((prev: any) => ({ ...prev, [varKey]: vars }));
    },
    [setFormData],
  );

  // RangeSliderInput calls onChange(name, value) directly (not a DOM event) — keep this
  // signature in sync with handleFieldChange in ModelSettings.tsx / handleChange in
  // DynamicFormField.tsx, which the slider was originally written against.
  const handleSettingChange = (name: string, value: any) => {
    setFormData((prev: any) => ({
      ...prev,
      settings: { ...prev.settings, [name]: value },
    }));
  };

  const renderSetting = (s: any) => {
    const { name, description, type, options, allowMultiple } = s;
    return (
      <div key={name} className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-foreground">{name}</span>
          {description && (
            <span className="group relative cursor-help">
              <Info className="w-3 h-3 text-muted-foreground" />
              <span className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-2 w-44 px-2 py-1.5 rounded-lg bg-popover border border-border text-[11px] text-muted-foreground opacity-0 group-hover:opacity-100 z-20 shadow-lg transition-opacity">
                {description}
              </span>
            </span>
          )}
        </div>
        {(type === "integer" || type === "float") && (
          <RangeSliderInput
            setting={s}
            value={formData.settings[name]}
            onChange={handleSettingChange}
          />
        )}
        {type === "boolean" && (
          <div className="flex items-center gap-2">
            <Checkbox
              checked={formData.settings[name] ?? false}
              onCheckedChange={(v) =>
                setFormData((p: any) => ({
                  ...p,
                  settings: { ...p.settings, [name]: v },
                }))
              }
            />
            <span className="text-xs text-muted-foreground">
              {formData.settings[name] ? "Enabled" : "Disabled"}
            </span>
          </div>
        )}
        {type === "select" && (
          <div className="flex flex-wrap gap-1.5">
            {/* Saved single-select values may be a plain string (e.g. "16:9") rather than
                an array — normalize so both the active highlight and the toggle below agree
                on a consistent array shape. */}
            {(() => {
              const rawVal = formData.settings[name];
              const curArr: string[] = Array.isArray(rawVal)
                ? rawVal
                : rawVal
                  ? [rawVal]
                  : [];
              return options?.map((opt: string, i: number) => {
                const active = curArr.includes(opt);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      const updated = active
                        ? curArr.filter((x) => x !== opt)
                        : allowMultiple
                          ? [...curArr, opt]
                          : [opt];
                      setFormData((p: any) => ({
                        ...p,
                        settings: { ...p.settings, [name]: updated },
                      }));
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${active ? "bg-primary border-primary text-primary-foreground" : "bg-secondary border-border text-muted-foreground hover:border-primary/40"}`}
                  >
                    {opt}
                  </button>
                );
              });
            })()}
          </div>
        )}
        {(type === "string" || !type) && (
          <Input
            name={name}
            value={formData.settings[name] || ""}
            onChange={(e) => handleSettingChange(name, e.target.value)}
            className="h-9 bg-background border-border focus:ring-2 focus:ring-primary/30 focus:border-primary/50 text-sm"
          />
        )}
      </div>
    );
  };

  if (!selectedModel) return null;

  return (
    <div className="space-y-5">
      {selectedModel.systemprompt && (
        <PromptArea
          label="System Prompt"
          field="systemprompt"
          value={formData.systemprompt}
          placeholder="Define the AI's behavior, persona, and constraints…"
          variables={(formData.systemVariables || []).filter(
            (v) => v && v.identifier && v.name && v.name.trim() !== "",
          )}
          onTextChange={handleTextChange}
          onVarsChange={handleVarsChange}
          hasAttemptedSave={hasAttemptedSave}
        />
      )}

      {selectedModel.enablePrompt !== false && (
        <PromptArea
          label="User Prompt"
          field="prompt"
          value={formData.prompt}
          required
          placeholder="What should the user input? Add $$variables for dynamic fields…"
          variables={(formData.promptVariables || []).filter(
            (v) => v && v.identifier && v.name && v.name.trim() !== "",
          )}
          onTextChange={handleTextChange}
          onVarsChange={handleVarsChange}
          hasAttemptedSave={hasAttemptedSave}
        />
      )}

      {selectedModel.negativeprompt && (
        <PromptArea
          label="Negative Prompt"
          field="negativeprompt"
          value={formData.negativeprompt}
          placeholder="What should the model avoid generating?"
          variables={(formData.negativeVariables || []).filter(
            (v) => v && v.identifier && v.name && v.name.trim() !== "",
          )}
          onTextChange={handleTextChange}
          onVarsChange={handleVarsChange}
          hasAttemptedSave={hasAttemptedSave}
        />
      )}

      {/* ── Image input ─────────────────────────────────────────────────────── */}
      {selectedModel.mediaCapabilities?.image?.acceptsInput &&
        !selectedModel.mediaCapabilities?.image?.optional && (
          // Model REQUIRES image — no checkbox, always active
          <div className="flex items-start gap-3 px-3.5 py-3 rounded-xl border border-primary/20 bg-primary/5">
            <div className="w-4 h-4 mt-0.5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <div className="w-2 h-2 rounded-full bg-primary-foreground" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Image Input{" "}
                <span className="ml-1 text-xs font-normal text-primary">
                  required by model
                </span>
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Users must upload an image to run this app.
              </p>
            </div>
          </div>
        )}
      {selectedModel.mediaCapabilities?.image?.optional && (
        // Model OPTIONALLY accepts image — show togglable checkbox
        <div
          className="flex items-start gap-3 px-3.5 py-3 rounded-xl border border-border bg-secondary/20 cursor-pointer hover:border-primary/30 transition-colors"
          onClick={(e) => {
            if ((e.target as Element).closest('button[role="checkbox"]'))
              return;
            setFormData((p: any) => ({
              ...p,
              mediaCapabilities: {
                ...p.mediaCapabilities,
                image: {
                  ...p.mediaCapabilities?.image,
                  optional: !p.mediaCapabilities?.image?.optional,
                },
              },
            }));
          }}
        >
          <Checkbox
            checked={Boolean(formData.mediaCapabilities?.image?.optional)}
            className="mt-0.5 flex-shrink-0"
            onCheckedChange={(v) =>
              setFormData((p: any) => ({
                ...p,
                mediaCapabilities: {
                  ...p.mediaCapabilities,
                  image: {
                    ...p.mediaCapabilities?.image,
                    optional: Boolean(v),
                  },
                },
              }))
            }
          />
          <div>
            <p className="text-sm font-semibold text-foreground">
              Accept Image Input{" "}
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                (optional)
              </span>
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {formData.mediaCapabilities?.image?.optional
                ? "Users can upload an image when running this app. Uncheck to disable."
                : "Image input is disabled. Check to allow users to upload an image."}
            </p>
          </div>
        </div>
      )}

      {/* ── Video input ─────────────────────────────────────────────────────── */}
      {selectedModel.mediaCapabilities?.video?.acceptsInput &&
        !selectedModel.mediaCapabilities?.video?.optional && (
          <div className="flex items-start gap-3 px-3.5 py-3 rounded-xl border border-primary/20 bg-primary/5">
            <div className="w-4 h-4 mt-0.5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <div className="w-2 h-2 rounded-full bg-primary-foreground" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Video Input{" "}
                <span className="ml-1 text-xs font-normal text-primary">
                  required by model
                </span>
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Users must upload a video to run this app.
              </p>
            </div>
          </div>
        )}
      {selectedModel.mediaCapabilities?.video?.optional && (
        <div
          className="flex items-start gap-3 px-3.5 py-3 rounded-xl border border-border bg-secondary/20 cursor-pointer hover:border-primary/30 transition-colors"
          onClick={(e) => {
            if ((e.target as Element).closest('button[role="checkbox"]'))
              return;
            setFormData((p: any) => ({
              ...p,
              mediaCapabilities: {
                ...p.mediaCapabilities,
                video: {
                  ...p.mediaCapabilities?.video,
                  optional: !p.mediaCapabilities?.video?.optional,
                },
              },
            }));
          }}
        >
          <Checkbox
            checked={Boolean(formData.mediaCapabilities?.video?.optional)}
            className="mt-0.5 flex-shrink-0"
            onCheckedChange={(v) =>
              setFormData((p: any) => ({
                ...p,
                mediaCapabilities: {
                  ...p.mediaCapabilities,
                  video: {
                    ...p.mediaCapabilities?.video,
                    optional: Boolean(v),
                  },
                },
              }))
            }
          />
          <div>
            <p className="text-sm font-semibold text-foreground">
              Accept Video Input{" "}
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                (optional)
              </span>
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {formData.mediaCapabilities?.video?.optional
                ? "Users can upload a video when running this app. Uncheck to disable."
                : "Video input is disabled. Check to allow users to upload a video."}
            </p>
          </div>
        </div>
      )}

      {/* ── Audio input ─────────────────────────────────────────────────────── */}
      {selectedModel.mediaCapabilities?.audio?.acceptsInput &&
        !selectedModel.mediaCapabilities?.audio?.optional && (
          <div className="flex items-start gap-3 px-3.5 py-3 rounded-xl border border-primary/20 bg-primary/5">
            <div className="w-4 h-4 mt-0.5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <div className="w-2 h-2 rounded-full bg-primary-foreground" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Audio Input{" "}
                <span className="ml-1 text-xs font-normal text-primary">
                  required by model
                </span>
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Users must upload an audio file to run this app.
              </p>
            </div>
          </div>
        )}
      {selectedModel.mediaCapabilities?.audio?.optional && (
        <div
          className="flex items-start gap-3 px-3.5 py-3 rounded-xl border border-border bg-secondary/20 cursor-pointer hover:border-primary/30 transition-colors"
          onClick={(e) => {
            if ((e.target as Element).closest('button[role="checkbox"]'))
              return;
            setFormData((p: any) => ({
              ...p,
              mediaCapabilities: {
                ...p.mediaCapabilities,
                audio: {
                  ...p.mediaCapabilities?.audio,
                  optional: !p.mediaCapabilities?.audio?.optional,
                },
              },
            }));
          }}
        >
          <Checkbox
            checked={Boolean(formData.mediaCapabilities?.audio?.optional)}
            className="mt-0.5 flex-shrink-0"
            onCheckedChange={(v) =>
              setFormData((p: any) => ({
                ...p,
                mediaCapabilities: {
                  ...p.mediaCapabilities,
                  audio: {
                    ...p.mediaCapabilities?.audio,
                    optional: Boolean(v),
                  },
                },
              }))
            }
          />
          <div>
            <p className="text-sm font-semibold text-foreground">
              Accept Audio Input{" "}
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                (optional)
              </span>
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {formData.mediaCapabilities?.audio?.optional
                ? "Users can upload an audio file when running this app. Uncheck to disable."
                : "Audio input is disabled. Check to allow users to upload an audio file."}
            </p>
          </div>
        </div>
      )}

      {/* Advanced settings */}
      {selectedModel.settings?.length > 0 && (
        <div className="rounded-xl border border-border overflow-hidden">
          <button
            type="button"
            onClick={() => setSettingsOpen((o) => !o)}
            className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-foreground bg-secondary/20 hover:bg-secondary/40 transition-colors"
          >
            Advanced Settings
            {settingsOpen ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </button>
          {settingsOpen && (
            <div className="px-4 py-4 space-y-5 border-t border-border bg-background">
              {selectedModel.settings.map((s: any) => renderSetting(s))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Step2PromptConfig;
