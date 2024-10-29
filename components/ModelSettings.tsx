import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion"; // For animations
import { Settings } from "lucide-react"; // Icons
import DynamicFormField from "./ui/DynamicFormField";
import { seed } from "@/payload/fields/settings/seed";

interface Model {
  model: {
    id: string;
    name: string;
    description: string;
    modelType: string;
    cost: number;
    commission: number;
    provider: { text: string; image: string };
    examples: { example: string; id: string }[];
    replicatetextsettings: string[];
    settings: {
      falaudiosettings: string[];
      replicateimagesettings?: string[];
      ModelImageReplicateSettings: Record<string, any>;
      ModelAudioFalSettings?: Record<string, any>; // Added for audio
    };
  };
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

const ModelSettings: React.FC<Model> = ({
  settings,
  model,
  onSettingsChange,
  showAdvancedSettings,
}) => {
  const [localSettings, setLocalSettings] = useState(
    filterRelevantSettings(
      model.modelType === "audio"
        ? model.settings.ModelAudioFalSettings // For audio models
        : model.settings.ModelImageReplicateSettings, // For other models
      model.modelType === "audio"
        ? model.settings.falaudiosettings // Audio settings
        : model.settings.replicateimagesettings // image settings
    )
  );

  const fieldConfigs: Record<string, FieldConfig> = {};

  if (model.modelType === "audio") {
    fieldConfigs.seconds_start = {
      type: "range",
      min: model.settings.ModelAudioFalSettings?.seconds_start_group
        ?.seconds_start_min,
      max: model.settings.ModelAudioFalSettings?.seconds_start_group
        ?.seconds_start_max,
    };
    fieldConfigs.seconds_total = {
      type: "range",
      min: model.settings.ModelAudioFalSettings?.seconds_total_group
        ?.seconds_total_min,
      max: model.settings.ModelAudioFalSettings?.seconds_total_group
        ?.seconds_total_max,
    };
    fieldConfigs.steps = {
      type: "range",
      min: model.settings.ModelAudioFalSettings?.steps_group?.steps_min,
      max: model.settings.ModelAudioFalSettings?.steps_group?.steps_max,
    };
  } else {
    fieldConfigs.output_format = {
      type: "select",
      options: [
        { value: "jpg", label: "JPG" },
        { value: "png", label: "PNG" },
        { value: "webp", label: "WEBP" },
      ],
    };
    fieldConfigs.aspect_ratio = {
      type: "select",
      options: [
        { value: "1_1", label: "1:1" },
        { value: "16_9", label: "16:9" },
        { value: "21_9", label: "21:9" },
        { value: "4_3", label: "4:3" },
        { value: "9_16", label: "9:16" },
        { value: "3_4", label: "3:4" },
        { value: "9_21", label: "9:21" },
        { value: "3_2", label: "3:2" },
        { value: "2_3", label: "2:3" },
      ],
    };
    fieldConfigs.output_quality = {
      type: "range",
      min: model?.settings?.ModelImageReplicateSettings?.output_quality_group
        ?.output_quality_min,
      max: model?.settings?.ModelImageReplicateSettings?.output_quality_group
        ?.output_quality_max,
    };
    fieldConfigs.prompt_strength = {
      type: "range",
      min: model?.settings?.ModelImageReplicateSettings?.prompt_strength_group
        ?.prompt_strength_min,
      max: model?.settings?.ModelImageReplicateSettings?.prompt_strength_group
        ?.prompt_strength_max,
    };
    fieldConfigs.upscale = {
      type: "range",
      min: model?.settings?.ModelImageReplicateSettings?.upscale_group
        ?.upscale_min,
      max: model?.settings?.ModelImageReplicateSettings?.upscale_group
        ?.upscale_max,
    };
    fieldConfigs.codeformer_fidelity = {
      type: "range",
      min: model?.settings?.ModelImageReplicateSettings
        ?.codeformer_fidelity_group?.codeformer_fidelity_min,
      max: model?.settings?.ModelImageReplicateSettings
        ?.codeformer_fidelity_group?.codeformer_fidelity_max,
    };
    fieldConfigs.face_upsample = {
      type: "checkbox",
    };
    fieldConfigs.background_enhance = {
      type: "checkbox",
    };
    fieldConfigs.seed = {
      type: "range",
      min: model?.settings?.ModelImageReplicateSettings?.seed_group?.seed_min,
      max: model?.settings?.ModelImageReplicateSettings?.seed_group?.seed_max,
    };
    fieldConfigs.cfg = {
      type: "range",
      min: model?.settings?.ModelImageReplicateSettings?.cfg_group?.cfg_min,
      max: model?.settings?.ModelImageReplicateSettings?.cfg_group?.cfg_max,
    };
    fieldConfigs.steps = {
      type: "range",
      min: model?.settings?.ModelImageReplicateSettings?.steps_group?.steps_min,
      max: model?.settings?.ModelImageReplicateSettings?.steps_group?.steps_max,
    };
  }

  function filterRelevantSettings(
    allSettings: Record<string, any>,
    allowedKeys?: string[]
  ) {
    if (!allowedKeys) return {};
    return Object.fromEntries(
      Object.entries(allSettings).filter(([key]) => allowedKeys.includes(key))
    );
  }

  const handleFieldChange = (name: string, value: any) => {
    const updatedSettings = { ...localSettings, [name]: value };
    setLocalSettings(updatedSettings);
    onSettingsChange(updatedSettings);
  };
  useEffect(() => {
    // console.log("Model Type:", model.modelType);

    const audioSettings = model.settings.ModelAudioFalSettings;
    const settingsArray = model.settings.falaudiosettings;

    // console.log("Model Audio Settings:", audioSettings);
    // console.log("Audio Settings Array:", settingsArray);

    const relevantSettings = filterRelevantSettings(
      model.modelType === "audio"
        ? audioSettings
        : model.settings.ModelImageReplicateSettings,
      model.modelType === "audio"
        ? settingsArray
        : model.settings.replicateimagesettings
    );
  
    setLocalSettings(relevantSettings);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="border border-indigo-500 rounded-xl p-8 shadow-xl bg-gradient-to-br from-indigo-900 to-indigo-700 mt-8 mb-4"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Settings className="text-yellow-300 w-8 h-8" />
          <h3 className="text-3xl font-bold text-yellow-300">
            Advanced Settings
          </h3>
        </div>
      </div>

      {/* Dynamic Form Fields */}
      {model.modelType === "image" && (
        <div className="grid grid-cols-1 gap-6">
          {model.settings.replicateimagesettings?.map((setting, i) => (
            <motion.div
              key={i}
              className="w-100 p-4 bg-indigo-800 rounded-xl shadow-lg hover:shadow-2xl transition-transform duration-200"
              whileHover={{ scale: 1.03 }}
            >
              <label className="block text-lg font-semibold text-white mb-2">
                {setting.replace(/_/g, " ")}:
              </label>

              <DynamicFormField
                setting={setting}
                value={localSettings[setting] || ""}
                config={fieldConfigs[setting] || { type: "text" }}
                onChange={handleFieldChange}
              />
            </motion.div>
          ))}
        </div>
      )}
      {model.modelType === "audio" && (
        <div className="grid grid-cols-1 gap-6">
          {model.settings.falaudiosettings?.map((setting, i) => (
            <motion.div
              key={i}
              className="p-4 bg-indigo-800 rounded-xl shadow-lg hover:shadow-2xl transition-transform duration-200"
              whileHover={{ scale: 1.03 }}
            >
              <label className="block text-lg font-semibold text-white mb-2">
                {setting.replace(/_/g, " ")}:
              </label>

              <DynamicFormField
                setting={setting}
                value={localSettings[setting] || ""}
                config={fieldConfigs[setting] || { type: "text" }}
                onChange={handleFieldChange}
              />
            </motion.div>
          ))}
        </div>
      )}
      {/* Advanced Settings Section with Animation */}
      <AnimatePresence>
        {showAdvancedSettings && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="overflow-hidden mt-6"
          ></motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ModelSettings;
