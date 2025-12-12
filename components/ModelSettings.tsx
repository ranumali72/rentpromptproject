// export default ModelSettings;
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Settings } from "lucide-react";
import RangeSliderInput from "./ui/RangeSliderInput";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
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
}

interface FieldConfig {
  type: "select" | "range" | "text" | "checkbox";
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
}

const ModelSettings: React.FC<ModelSettingsProps & { compact?: boolean }> = ({
  settings,
  model,
  onSettingsChange,
  settings: initialSettings,
  compact = false,
}) => {
  const [localSettings, setLocalSettings] =
    useState<Record<string, string | number>>(settings);
  // const [selectedOptions, setSelectedOptions] = useState<string | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<{
    [key: string]: any;
  }>({});

  // Initialize selectedOptions with saved settings
  useEffect(() => {
    if (settings && Object.keys(settings).length > 0) {
      setSelectedOptions(settings);
      setLocalSettings(settings);
    }
  }, [settings]);

  const handleFieldChange = (name?: string, value?: any, type?: string) => {
    let updatedSettings = { ...localSettings };

    
    if (type === "select") {
      const currentValue = selectedOptions[name];
      const updatedSelection = currentValue === value ? null : value;

      const updatedSelectedOptions = {
        ...selectedOptions,
        [name]: updatedSelection,
      };
  // console.log("updatedSelectedOptions",updatedSelectedOptions)
      setSelectedOptions(updatedSelectedOptions);
  
      // Update model/local settings too
      updatedSettings[name] = updatedSelection;
    } else {
      // Handle other types (string, number, etc.)
      updatedSettings[name] = value;
    }
    setLocalSettings(updatedSettings);
    onSettingsChange(updatedSettings);
  };

  const generateFieldConfig = (setting) => {
    switch (setting.type) {
      case "integer":
        return {
          type: "range",
          min: setting.min || 0, // If min exists, use it; otherwise, default to 0
          max: setting.max || 100, // If max exists, use it; otherwise, default to 100
        };
      case "string":
        return {
          type: "text",
        };
      case "boolean":
        return {
          type: "checkbox",
        };
      case "select":
        return {
          type: "select",
          options: setting.options || [], // If options exist, use them
        };
      default:
        return {
          type: "text", // Fallback type
        };
    }
  };

  const renderSettingInput = (setting: any) => {
    const { name, description, type, options, allowMultiple } = setting;

    switch (type) {
      case "integer":
      case "float":
        return (
          <div className="mb-2 w-full" key={name}>
            <RangeSliderInput
              key={name}
              setting={setting}
              value={localSettings[name] ?? setting.default ?? setting.min ?? 0}
              onChange={handleFieldChange}
              compact={compact}
              // onChange={(value) => handleFieldChange(name, value)}
            />
          </div>
        );
      case "boolean":
        return (
          <div className="mb-2 flex items-center gap-2" key={name}>
            <Checkbox
              className="h-5 w-5 text-primary border-border"
              checked={!!localSettings[name]}
              onCheckedChange={(checked) => handleFieldChange(name, checked, "checkbox")}
            />
            <div className="flex flex-col items-start">
              <Label className={compact ? "text-sm font-medium" : "card-title mb-1"}>{name}</Label>
              {description && !compact && (
                <p className="card-subtitle italic break-words whitespace-normal text-xs">
                  {description}
                </p>
              )}
            </div>
          </div>
        );
      case "select":
        return (
          <div className="mb-2 w-full" key={name}>
            <div className="flex flex-col items-start">
              <Label className={compact ? "text-sm font-medium mb-1.5" : "card-title mb-1"}>{name}</Label>
              {description && !compact && (
                <p className="card-subtitle italic break-words whitespace-normal text-xs">
                  {description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2 mt-1">
              {options?.map((opt, index) => (
                <div
                  key={opt.id || index}
                  onClick={() => handleFieldChange(name, opt, "select")}
                  className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-medium border transition-colors duration-200 ${
                    selectedOptions[name] === opt
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-secondary/50 text-secondary-foreground hover:bg-secondary border-transparent hover:border-border"
                  }`}
                >
                  {opt}
                </div>
              ))}
            </div>
          </div>
        );

      case "string":
      default:
        return (
          <div className="mb-2 w-full" key={name}>
            <div className="flex flex-col items-start">
              <Label className={compact ? "text-sm font-medium mb-1.5" : "card-title mb-1"}>{name}</Label>
            </div>
            <Input
              type="text"
              name={name}
              value={localSettings[name] || ""}
              className={compact ? "h-8 text-sm" : "bg-secondary text-secondary-foreground border-border"}
              onChange={(e) => handleFieldChange(name, e.target.value)}
            />
          </div>
        );
    }
  };

  const fieldConfigs: Record<string, FieldConfig> =
    model.type === "audio"
      ? Object.fromEntries(
          model.settings.map((setting) => [
            setting.name,
            generateFieldConfig(setting),
          ])
        )
      : {
          output_format: {
            type: "select",
            options: [
              { value: "jpg", label: "JPG" },
              { value: "png", label: "PNG" },
              { value: "webp", label: "WEBP" },
            ],
          },
          aspect_ratio: {
            type: "select",
            options: [
              { value: "1_1", label: "1:1" },
              { value: "16_9", label: "16:9" },
              { value: "21_9", label: "21:9" },
              { value: "4_3", label: "4:3" },
            ],
          },
        };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={compact 
        ? "w-full space-y-4" 
        : "card-border-enhanced rounded-lg p-3 md:p-6 shadow-md bg-card mt-8 mb-4"}
    >
      {!compact && (
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Settings className="text-card-foreground w-8 h-8" />
            <h3 className="text-3xl font-semibold card-title text-card-foreground">
              Advanced Settings
            </h3>
          </div>
        </div>
      )}

      {/* Dynamic Form Fields */}
      {model.type && (
        <div className={compact ? "flex flex-col gap-3" : "grid grid-cols-1 md:grid-cols-2 gap-3"}>
          {model.settings?.map((setting, i) => {
             // Determine column span: sliders/long text get 2 columns, checkboxes/selects get 1 (or 2 if needed)
             const isFullWidth = setting.type === "integer" || setting.type === "string" || (setting.type === "select" && (setting.options?.length || 0) > 4);
            return (
              <div
                key={i}
                className={compact 
                    ? "p-0" // Minimal wrapper for compact
                    : `p-3 bg-secondary/50 rounded-lg shadow-sm border border-border/50 ${isFullWidth ? "col-span-1 md:col-span-2" : "col-span-1"}`
                }
              >
                <div key={setting.name} className="text-secondary-foreground">
                  {renderSettingInput(setting)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default ModelSettings;
