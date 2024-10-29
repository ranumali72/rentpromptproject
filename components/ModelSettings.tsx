import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, m } from "framer-motion"; // For animations
import { Settings, ChevronDown, ChevronUp } from "lucide-react"; // Icons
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
      replicateimagesettings?: string[];
      ModelImageReplicateSettings: Record<string, any>;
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
      model.settings.ModelImageReplicateSettings,
      model.settings.replicateimagesettings
    )
  );

  const fieldConfigs: Record<string, FieldConfig> = {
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
        { value: "9_16", label: "9:16" },
        { value: "3_4", label: "3:4" },
        { value: "9_21", label: "9:21" },
        { value: "3_2", label: "3:2" },
        { value: "2_3", label: "2:3" },
      ],
    },
    output_quality: {
      type: "range",
      min: model?.settings?.ModelImageReplicateSettings?.output_quality_group?.output_quality_min,
      max: model?.settings?.ModelImageReplicateSettings?.output_quality_group?.output_quality_max,
    },
    seed: {
      type:'range',
      min:model?.settings?.ModelImageReplicateSettings?.seed_group?.seed_min,
      max:model?.settings?.ModelImageReplicateSettings?.seed_group?.seed_max,
    },
    prompt_strength: {
      type: "range",
      min: model?.settings?.ModelImageReplicateSettings?.prompt_strength_group?.prompt_strength_min,
      max: model?.settings?.ModelImageReplicateSettings?.prompt_strength_group?.prompt_strength_max,
    },
    steps: {
      type: "range",
      min: model?.settings?.ModelImageReplicateSettings?.steps_min_group?.steps_min,
      max: model?.settings?.ModelImageReplicateSettings?.steps_min_group?.steps_max,
    },
    upscale: {
      type: "range",
      min: model?.settings?.ModelImageReplicateSettings?.upscale_group?.upscale_min,
      max: model?.settings?.ModelImageReplicateSettings?.upscale_group?.upscale_max,
    },
    face_upsample: {
      type: "checkbox",
    },
    background_enhance: {
      type: "checkbox",
    },
    codeformer_fidelity: {
      type: "range",
      min: model?.settings?.ModelImageReplicateSettings?.codeformer_fidelity_group?.codeformer_fidelity_min,
      max: model?.settings?.ModelImageReplicateSettings?.codeformer_fidelity_group?.codeformer_fidelity_max,
    },
    cfg: {
      type: "range",
      min: model?.settings?.ModelImageReplicateSettings?.cfg_group?.cfg_min,
      max: model?.settings?.ModelImageReplicateSettings?.cfg_group?.cfg_max,
    },
  };

  function filterRelevantSettings(
    allSettings: Record<string, any>,
    allowedKeys?: string[]
  ) {
    if (!allowedKeys) return {};
    return Object.fromEntries(
      Object.entries(allSettings).filter(([key]) => allowedKeys.includes(key))
    );
  }

  const handleSliderChange = (setting: string, value: number) => {
    const updatedSettings = { ...localSettings, [setting]: value };
    setLocalSettings(updatedSettings);
    onSettingsChange(updatedSettings);
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    const updatedSettings = { ...localSettings, [name]: value };
    setLocalSettings(updatedSettings);
    onSettingsChange(updatedSettings);
  };

  useEffect(() => {
    const relevantSettings = filterRelevantSettings(
      model.settings.ModelImageReplicateSettings,
      model.settings.replicateimagesettings
    );
    setLocalSettings(relevantSettings);
  }, [model.settings]);
  
  const handleFieldChange = (name: string, value: any) => {
    const updatedSettings = { ...localSettings, [name]: value };
    setLocalSettings(updatedSettings);
    onSettingsChange(updatedSettings);
  };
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  {model.settings.replicateimagesettings?.map((setting, i) => (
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
        value={localSettings[setting]}
        config={fieldConfigs[setting] || { type: "text" }}
        onChange={handleFieldChange}
      />
    </motion.div>
  ))}
</div>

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
