import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion"; // For animations
import { Settings, ChevronDown, ChevronUp } from "lucide-react"; // Icons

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

  const handleSelectChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {model.settings.replicateimagesettings?.map((setting, i) => (
          <motion.div
            key={i}
            className="p-6 bg-indigo-800 rounded-xl shadow-lg hover:shadow-2xl transition-transform duration-200"
            whileHover={{ scale: 1.03 }}
          >
            <label className="block text-lg font-semibold text-white mb-2">
              {setting.replace(/_/g, " ")}:
            </label>

            {setting === "output_format" ? (
              <select
                name={setting}
                value={localSettings.output_format || ""}
                onChange={handleSelectChange}
                className="w-full p-3 bg-indigo-900 text-white rounded-lg focus:ring-2 focus:ring-yellow-400"
              >
                <option value="jpg">JPG</option>
                <option value="png">PNG</option>
                <option value="webp">WEBP</option>
              </select>
            ) : setting === "aspect_ratio" ? (
              <select
                name={setting}
                value={localSettings.aspect_ratio || ""}
                onChange={handleSelectChange}
                className="w-full p-3 bg-indigo-900 text-white rounded-lg focus:ring-2 focus:ring-yellow-400"
              >
                <option value="1_1">1:1</option>
                <option value="16_9">16:9</option>
                <option value="21_9">21:9</option>
                <option value="2_3">2:3</option>
                <option value="3_2">3:2</option>
                <option value="4_5">4:5</option>
                <option value="5_4">5:4</option>
                <option value="9_16">9:16</option>
                <option value="9_21">9:21</option>
              </select>
            ) : (
              <div className="flex items-center gap-4">
                <input
                    type="range"
                    name={setting}
                    min="0"
                    max="100"
                    value={localSettings[setting] || 0}
                    onChange={(e) =>
                      handleSliderChange(setting, Number(e.target.value))
                    }
                    className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 focus:outline-none"
                    style={{
                      backgroundSize: `${localSettings[setting] || 0}% 100%`,
                      backgroundRepeat: "no-repeat",
                    }}
                  />
                <span className="text-xl font-medium text-white">
                  {localSettings[setting] || 0}
                </span>
              </div>
            )}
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
          >
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ModelSettings;
