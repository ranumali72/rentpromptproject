"use client";
import { useState, useEffect } from "react";
import { SlidersHorizontal } from "lucide-react";
import RangeSliderInput from "./ui/RangeSliderInput";
import { Input } from "./ui/input";

interface Model {
  id: string;
  name: string;
  description: string;
  type: string;
  cost: number;
  commission: number;
  provider: string;
  examples: { example: string; id: string }[];
  settings: any;
}

interface ModelSettingsProps {
  model: Model;
  settings: Record<string, string | number>;
  onSettingsChange: (updatedSettings: Record<string, string | number>) => void;
  showAdvancedSettings: boolean;
  compact?: boolean;
}

const ModelSettings: React.FC<ModelSettingsProps> = ({
  settings,
  model,
  onSettingsChange,
  compact = false,
}) => {
  const [localSettings, setLocalSettings] =
    useState<Record<string, any>>(settings);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, any>>({});

  useEffect(() => {
    setSelectedOptions(settings ?? {});
    setLocalSettings(settings ?? {});
  }, [settings]);

  const handleFieldChange = (name?: string, value?: any, type?: string) => {
    let updatedSettings = { ...localSettings };

    if (type === "select") {
      const currentValue = selectedOptions[name];
      const updatedSelection = currentValue === value ? null : value;
      setSelectedOptions((prev) => ({ ...prev, [name]: updatedSelection }));
      updatedSettings[name] = updatedSelection;
    } else {
      updatedSettings[name] = value;
    }

    setLocalSettings(updatedSettings);
    onSettingsChange(updatedSettings);
  };

  const renderField = (setting: any) => {
    const { name, description, type, options } = setting;
    const label = name.replace(/_/g, " ");

    switch (type) {
      case "integer":
      case "float":
        return (
          <RangeSliderInput
            key={name}
            setting={setting}
            value={localSettings[name] ?? setting.default ?? setting.min ?? 0}
            onChange={handleFieldChange}
            compact={compact}
          />
        );

      case "boolean": {
        const isOn = localSettings[name] !== undefined
          ? !!localSettings[name]
          : !!setting.defaultValueBoolean;
        return (
          <div className="flex items-center justify-between gap-3" key={name}>
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground capitalize truncate">
                {label}
              </p>
              {description && (
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                  {description}
                </p>
              )}
            </div>
            {/* Inline toggle — no extra Radix dependency needed */}
            <button
              type="button"
              role="switch"
              aria-checked={isOn}
              onClick={() => handleFieldChange(name, !isOn, "checkbox")}
              className={`relative shrink-0 w-10 h-5 rounded-full border transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary/40 ${
                isOn
                  ? "bg-primary border-primary"
                  : "bg-secondary border-border/60"
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  isOn ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        );
      }

      case "select":
        return (
          <div className="space-y-2" key={name}>
            <p className="text-sm font-medium text-foreground capitalize">
              {label}
            </p>
            {description && (
              <p className="text-xs text-muted-foreground leading-relaxed">
                {description}
              </p>
            )}
            <div className="flex flex-wrap gap-1.5">
              {options?.map((opt: any, index: number) => {
                // Active if user selected it; fall back to model's defaultValueString
                const activeValue = selectedOptions[name] !== undefined
                  ? selectedOptions[name]
                  : setting.defaultValueString;
                const isActive = activeValue === opt;
                return (
                  <button
                    key={opt?.id ?? index}
                    type="button"
                    onClick={() => handleFieldChange(name, opt, "select")}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-all duration-150 ${
                      isActive
                        ? "bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/20"
                        : "bg-secondary/60 text-muted-foreground border-border/50 hover:bg-secondary hover:text-foreground hover:border-border"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        );

      case "string":
      default:
        return (
          <div className="space-y-2" key={name}>
            <p className="text-sm font-medium text-foreground capitalize">
              {label}
            </p>
            <Input
              type="text"
              name={name}
              value={localSettings[name] ?? ""}
              onChange={(e) => handleFieldChange(name, e.target.value)}
              className="h-9 text-sm bg-secondary/60 border-border/60 focus:border-primary/60 focus:ring-primary/20 rounded-xl"
            />
          </div>
        );
    }
  };

  if (!model?.settings?.length) return null;

  return (
    <div className="w-full">
      {/* Section header — only shown in non-compact / full-page contexts */}
      {!compact && (
        <div className="flex items-center gap-2 mb-5 pb-3 border-b border-border/40">
          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
            <SlidersHorizontal className="w-4 h-4 text-primary" />
          </div>
          <span className="text-sm font-semibold text-foreground">
            Advanced Settings
          </span>
        </div>
      )}

      <div className="flex flex-col gap-5">
        {model.settings.map((setting: any, i: number) => (
          <div
            key={i}
            className={
              compact
                ? ""
                : "pb-5 border-b border-border/20 last:border-0 last:pb-0"
            }
          >
            {renderField(setting)}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ModelSettings;
