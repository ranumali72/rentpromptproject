// // import React, { useEffect, useState } from "react";
// // import { motion, AnimatePresence } from "framer-motion"; // For animations
// // import { Settings } from "lucide-react"; // Icons
// // import DynamicFormField from "./ui/DynamicFormField";

// // interface Model {
// //   // model?: {
// //   //   id: any;
// //   //   name: any;
// //   //   description: any;
// //   //   modelType: any;
// //   //   cost: any;
// //   //   commission: any;
// //   //   provider: { text: any; image: any };
// //   //   examples: { example: any; id: any }[];
// //   //   replicatetextsettings: any[];
// //   //   settings: {
// //   //     falaudiosettings: any[];
// //   //     replicateimagesettings?: any[];
// //   //     ModelImageReplicateSettings: Record<any, any>;
// //   //     ModelAudioFalSettings?: Record<any, any>; // Added for audio
// //   //     replicatevideosettings?: any[];
// //   //   };
// //   // };
// //   // // settings?: Record<string, string | number>;
// //   // settings?: Record<string, string | number> | {};
// //   // onSettingsChange: (updatedSettings: Record<string, string | number>) => void;
// //   // showAdvancedSettings: boolean;

// //     model?: {
// //       id: string;
// //       name: string;
// //       description: string;
// //       modelType: "audio" | "image" | "video";
// //       cost: number;
// //       commission: number;
// //       provider: { text: string; image: string };
// //       examples: { example: string; id: string }[];
// //       settings: {
// //         falaudiosettings?: string[];
// //         replicateimagesettings?: string[];
// //         replicatevideosettings?: string[];
// //         ModelImageReplicateSettings?: Record<string, any>;
// //         ModelAudioFalSettings?: Record<string, any>;
// //       };
// //     };
// //     settings?: Record<string, string | number>;
// //     onSettingsChange: (updatedSettings: Record<string, string | number>) => void;
// //     showAdvancedSettings: boolean;

// // }
// // interface FieldConfig {
// //   type: "select" | "range" | "text" | "checkbox";
// //   options?: { value: string; label: string }[];
// //   min?: number;
// //   max?: number;
// // }

// // const ModelSettings: React.FC<Model> = ({
// //   settings,
// //   model,
// //   onSettingsChange,
// //   showAdvancedSettings,
// // }) => {
// //   const [localSettings, setLocalSettings] = useState<
// //     Record<string, string | number>
// //   >(settings || {});

// //   const fieldConfigs: Record<string, FieldConfig> = {};

// //   if (model?.modelType === "audio") {
// //     fieldConfigs.seconds_start = {
// //       type: "range",
// //       min: model?.settings?.ModelAudioFalSettings?.seconds_start_group
// //         ?.seconds_start_min,
// //       max: model?.settings?.ModelAudioFalSettings?.seconds_start_group
// //         ?.seconds_start_max,
// //     };
// //     fieldConfigs.seconds_total = {
// //       type: "range",
// //       min: model?.settings?.ModelAudioFalSettings?.seconds_total_group
// //         ?.seconds_total_min,
// //       max: model?.settings?.ModelAudioFalSettings?.seconds_total_group
// //         ?.seconds_total_max,
// //     };
// //     fieldConfigs.steps = {
// //       type: "range",
// //       min: model?.settings?.ModelAudioFalSettings?.steps_group?.steps_min,
// //       max: model?.settings?.ModelAudioFalSettings?.steps_group?.steps_max,
// //     };
// //   } else {
// //     fieldConfigs.output_format = {
// //       type: "select",
// //       options: [
// //         { value: "jpg", label: "JPG" },
// //         { value: "png", label: "PNG" },
// //         { value: "webp", label: "WEBP" },
// //       ],
// //     };
// //     fieldConfigs.aspect_ratio = {
// //       type: "select",
// //       options: [
// //         { value: "1_1", label: "1:1" },
// //         { value: "16_9", label: "16:9" },
// //         { value: "21_9", label: "21:9" },
// //         { value: "4_3", label: "4:3" },
// //         { value: "9_16", label: "9:16" },
// //         { value: "3_4", label: "3:4" },
// //         { value: "9_21", label: "9:21" },
// //         { value: "3_2", label: "3:2" },
// //         { value: "2_3", label: "2:3" },
// //       ],
// //     };
// //     fieldConfigs.output_quality = {
// //       type: "range",
// //       min: model?.settings?.ModelImageReplicateSettings?.output_quality_group
// //         ?.output_quality_min,
// //       max: model?.settings?.ModelImageReplicateSettings?.output_quality_group
// //         ?.output_quality_max,
// //     };
// //     fieldConfigs.prompt_strength = {
// //       type: "range",
// //       min: model?.settings?.ModelImageReplicateSettings?.prompt_strength_group
// //         ?.prompt_strength_min,
// //       max: model?.settings?.ModelImageReplicateSettings?.prompt_strength_group
// //         ?.prompt_strength_max,
// //     };
// //     fieldConfigs.upscale = {
// //       type: "range",
// //       min: model?.settings?.ModelImageReplicateSettings?.upscale_group
// //         ?.upscale_min,
// //       max: model?.settings?.ModelImageReplicateSettings?.upscale_group
// //         ?.upscale_max,
// //     };
// //     fieldConfigs.codeformer_fidelity = {
// //       type: "range",
// //       min: model?.settings?.ModelImageReplicateSettings
// //         ?.codeformer_fidelity_group?.codeformer_fidelity_min,
// //       max: model?.settings?.ModelImageReplicateSettings
// //         ?.codeformer_fidelity_group?.codeformer_fidelity_max,
// //     };
// //     fieldConfigs.face_upsample = {
// //       type: "checkbox",
// //     };
// //     fieldConfigs.background_enhance = {
// //       type: "checkbox",
// //     };
// //     fieldConfigs.seed = {
// //       type: "range",
// //       min: model?.settings?.ModelImageReplicateSettings?.seed_group?.seed_min,
// //       max: model?.settings?.ModelImageReplicateSettings?.seed_group?.seed_max,
// //     };
// //     fieldConfigs.cfg = {
// //       type: "range",
// //       min: model?.settings?.ModelImageReplicateSettings?.cfg_group?.cfg_min,
// //       max: model?.settings?.ModelImageReplicateSettings?.cfg_group?.cfg_max,
// //     };
// //     fieldConfigs.steps = {
// //       type: "range",
// //       min: model?.settings?.ModelImageReplicateSettings?.steps_group?.steps_min,
// //       max: model?.settings?.ModelImageReplicateSettings?.steps_group?.steps_max,
// //     };
// //   }

// //   function filterRelevantSettings(
// //     // allSettings: Record<string, any>,
// //     // allowedKeys?: string[]
// //     allSettings: Record<string, any> = {},
// //     allowedKeys?: string[]
// //   ) {
// //     if (!allowedKeys) return {};

// //     const flattenedSettings = Object.entries(allSettings).reduce(
// //       (acc, [key, value]) => {
// //         // Check if the value is a group object (like "steps_group")
// //         if (typeof value === "object" && value !== null) {
// //           // Add each key-value pair within the group to the accumulator
// //           Object.entries(value).forEach(([innerKey, innerValue]) => {
// //             if (allowedKeys.includes(innerKey)) {
// //               acc[innerKey] = innerValue;
// //             }
// //           });
// //         } else if (allowedKeys.includes(key)) {
// //           acc[key] = value;
// //         }
// //         return acc;
// //       },
// //       {} as Record<string, any>
// //     );

// //     return flattenedSettings;
// //   }

// //   const handleFieldChange = (name: string, value: any) => {
// //     const updatedSettings = { ...localSettings, [name]: value };
// //     setLocalSettings(updatedSettings);
// //     onSettingsChange(updatedSettings);
// //   };
// //   useEffect(() => {
// //     const audioModelSettings = model?.settings?.ModelAudioFalSettings;
// //     const imageModelSettings = model?.settings?.ModelImageReplicateSettings;
// //     const audioSettings = model?.settings?.falaudiosettings;
// //     const imageSettings = model?.settings?.replicateimagesettings;
// //     const videoSettings = model?.settings?.replicatevideosettings;

// //     const relevantSettings = filterRelevantSettings(
// //       model.modelType === "audio" ? audioModelSettings : imageModelSettings,
// //       model.modelType === "audio" ? audioSettings : imageSettings
// //     );

// //     setLocalSettings(relevantSettings);
// //   }, [model]);

// //   return (
// //     <motion.div
// //       initial={{ opacity: 0, y: 10 }}
// //       animate={{ opacity: 1, y: 0 }}
// //       transition={{ duration: 0.4 }}
// //       className="border border-indigo-500 rounded-xl p-8 shadow-xl bg-gradient-to-br from-indigo-900 to-indigo-700 mt-8 mb-4"
// //     >
// //       <div className="flex items-center justify-between mb-6">
// //         <div className="flex items-center gap-4">
// //           <Settings className="text-yellow-300 w-8 h-8" />
// //           <h3 className="text-3xl font-bold text-yellow-300">
// //             Advanced Settings
// //           </h3>
// //         </div>
// //       </div>

// //       {/* Dynamic Form Fields */}
// //       {model?.modelType === "image" && (
// //         <div className="grid grid-cols-1 gap-6">
// //           {model?.settings?.replicateimagesettings?.map((setting, i) => (
// //             <motion.div
// //               key={i}
// //               className="w-100 p-3 bg-indigo-800 rounded-xl shadow-lg hover:shadow-2xl transition-transform duration-200"
// //               whileHover={{ scale: 1.03 }}
// //             >
// //               <label className="block text-lg font-semibold text-white mb-2">
// //                 {setting?.replace(/_/g, " ")}:
// //               </label>

// //               <DynamicFormField
// //                 setting={setting}
// //                 value={localSettings[setting] || ""}
// //                 config={fieldConfigs[setting] || { type: "text" }}
// //                 onChange={handleFieldChange}
// //               />
// //             </motion.div>
// //           ))}
// //         </div>
// //       )}
// //       {model?.modelType === "audio" && (
// //         <div className="grid grid-cols-1 gap-6">
// //           {model?.settings?.falaudiosettings?.map((setting, i) => (
// //             <motion.div
// //               key={i}
// //               className="p-4 bg-indigo-800 rounded-xl shadow-lg hover:shadow-2xl transition-transform duration-200"
// //               whileHover={{ scale: 1.03 }}
// //             >
// //               <label className="block text-lg font-semibold text-white mb-2">
// //                 {setting?.replace(/_/g, " ")}:
// //               </label>

// //               <DynamicFormField
// //                 setting={setting}
// //                 value={localSettings[setting] || ""}
// //                 config={fieldConfigs[setting] || { type: "text" }}
// //                 onChange={handleFieldChange}
// //               />
// //             </motion.div>
// //           ))}
// //         </div>
// //       )}

// //       {model?.modelType === "video" && (
// //         <div className="grid grid-cols-1 gap-6">
// //           {model?.settings?.replicatevideosettings?.map((setting, i) => (
// //             <motion.div
// //               key={i}
// //               className="p-4 bg-indigo-800 rounded-xl shadow-lg hover:shadow-2xl transition-transform duration-200"
// //               whileHover={{ scale: 1.03 }}
// //             >
// //               <label className="block text-lg font-semibold text-white mb-2">
// //                 {setting?.replace(/_/g, " ")}:
// //               </label>

// //               <DynamicFormField
// //                 setting={setting}
// //                 value={localSettings[setting] || ""}
// //                 config={fieldConfigs[setting] || { type: "text" }}
// //                 onChange={handleFieldChange}
// //               />
// //             </motion.div>
// //           ))}
// //         </div>
// //       )}

// //       {/* Advanced Settings Section with Animation */}
// //       <AnimatePresence>
// //         {showAdvancedSettings && (
// //           <motion.div
// //             initial={{ height: 0, opacity: 0 }}
// //             animate={{ height: "auto", opacity: 1 }}
// //             exit={{ height: 0, opacity: 0 }}
// //             transition={{ duration: 0.5 }}
// //             className="overflow-hidden mt-6"
// //           ></motion.div>
// //         )}
// //       </AnimatePresence>
// //     </motion.div>
// //   );
// // };

// // export default ModelSettings;
// import React, { useEffect, useState } from "react";
// import { motion, AnimatePresence } from "framer-motion"; // For animations
// import { Settings } from "lucide-react"; // Icons
// import DynamicFormField from "./ui/DynamicFormField";

// interface ModelSettingsProps {
//   model?: {
//     id: string;
//     name: string;
//     description: string;
//     modelType: "audio" | "image" | "video";
//     cost: number;
//     commission: number;
//     provider: { text: string; image: string };
//     examples: { example: string; id: string }[];
//     settings: {
//       falaudiosettings?: string[];
//       replicateimagesettings?: string[];
//       replicatevideosettings?: string[];
//       ModelImageReplicateSettings?: Record<string, any>;
//       ModelAudioFalSettings?: Record<string, any>;
//     };
//   };
//   settings?: Record<string, string | number>;
//   onSettingsChange: (updatedSettings: Record<string, string | number>) => void;
//   showAdvancedSettings: boolean;
// }

// interface FieldConfig {
//   type: "select" | "range" | "text" | "checkbox";
//   options?: { value: string; label: string }[];
//   min?: number;
//   max?: number;
// }

// const ModelSettings: React.FC<ModelSettingsProps> = ({
//   settings = {},
//   model,
//   onSettingsChange,
//   showAdvancedSettings,
// }) => {
//   const [localSettings, setLocalSettings] = useState<Record<string, string | number>>(settings || {});

//   useEffect(() => {
//     if (!model) return;

//     const filterRelevantSettings = (
//       allSettings: Record<string, any> = {},
//       allowedKeys?: string[]
//     ) => {
//       if (!allowedKeys) return {};
//       return Object.fromEntries(
//         Object.entries(allSettings)
//           .flatMap(([key, value]) =>
//             typeof value === "object" && value !== null
//               ? Object.entries(value).filter(([innerKey]) => allowedKeys.includes(innerKey))
//               : [[key, value]]
//           )
//           .filter(([key]) => allowedKeys.includes(key))
//       );
//     };

//     const relevantSettings = filterRelevantSettings(
//       model?.modelType === "audio"
//         ? model?.settings?.ModelAudioFalSettings
//         : model?.settings?.ModelImageReplicateSettings,
//       model?.modelType === "audio"
//         ? model?.settings?.falaudiosettings
//         : model?.settings?.replicateimagesettings
//     );

//     setLocalSettings(relevantSettings);
//   }, [model]);

//   const handleFieldChange = (name: string, value: any) => {
//     const updatedSettings = { ...localSettings, [name]: value };
//     setLocalSettings(updatedSettings);
//     onSettingsChange(updatedSettings);
//   };

//   const fieldConfigs: Record<string, FieldConfig> = model?.modelType === "audio"
//     ? {
//         seconds_start: {
//           type: "range",
//           min: model?.settings?.ModelAudioFalSettings?.seconds_start_group?.seconds_start_min,
//           max: model?.settings?.ModelAudioFalSettings?.seconds_start_group?.seconds_start_max,
//         },
//         seconds_total: {
//           type: "range",
//           min: model?.settings?.ModelAudioFalSettings?.seconds_total_group?.seconds_total_min,
//           max: model?.settings?.ModelAudioFalSettings?.seconds_total_group?.seconds_total_max,
//         },
//         steps: {
//           type: "range",
//           min: model?.settings?.ModelAudioFalSettings?.steps_group?.steps_min,
//           max: model?.settings?.ModelAudioFalSettings?.steps_group?.steps_max,
//         },
//       }
//     : {
//         output_format: {
//           type: "select",
//           options: [
//             { value: "jpg", label: "JPG" },
//             { value: "png", label: "PNG" },
//             { value: "webp", label: "WEBP" },
//           ],
//         },
//         aspect_ratio: {
//           type: "select",
//           options: [
//             { value: "1_1", label: "1:1" },
//             { value: "16_9", label: "16:9" },
//             { value: "21_9", label: "21:9" },
//             { value: "4_3", label: "4:3" },
//           ],
//         },
//         output_quality: {
//           type: "range",
//           min: model?.settings?.ModelImageReplicateSettings?.output_quality_group?.output_quality_min,
//           max: model?.settings?.ModelImageReplicateSettings?.output_quality_group?.output_quality_max,
//         },
//       };

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 10 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.4 }}
//       className="border border-indigo-500 rounded-xl p-8 shadow-xl bg-gradient-to-br from-indigo-900 to-indigo-700 mt-8 mb-4"
//     >
//       <div className="flex items-center justify-between mb-6">
//         <div className="flex items-center gap-4">
//           <Settings className="text-yellow-300 w-8 h-8" />
//           <h3 className="text-3xl font-bold text-yellow-300">Advanced Settings</h3>
//         </div>
//       </div>

//       {/* Dynamic Form Fields */}
//       {model?.modelType && (
//         <div className="grid grid-cols-1 gap-6">
//           {(model.settings?.[model.modelType === "audio" ? "falaudiosettings" : "replicateimagesettings"] || []).map((setting, i) => (
//             <motion.div
//               key={i}
//               className="p-4 bg-indigo-800 rounded-xl shadow-lg hover:shadow-2xl transition-transform duration-200"
//               whileHover={{ scale: 1.03 }}
//             >
//               <label className="block text-lg font-semibold text-white mb-2">
//                 {setting.replace(/_/g, " ")}:
//               </label>
//               <DynamicFormField
//                 setting={setting}
//                 value={localSettings[setting] || ""}
//                 config={fieldConfigs[setting] || { type: "text" }}
//                 onChange={handleFieldChange}
//               />
//             </motion.div>
//           ))}
//         </div>
//       )}

//       {/* Animated Advanced Settings Section */}
//       <AnimatePresence>
//         {showAdvancedSettings && (
//           <motion.div
//             initial={{ height: 0, opacity: 0 }}
//             animate={{ height: "auto", opacity: 1 }}
//             exit={{ height: 0, opacity: 0 }}
//             transition={{ duration: 0.5 }}
//             className="overflow-hidden mt-6"
//           />
//         )}
//       </AnimatePresence>
//     </motion.div>
//   );
// };

// export default ModelSettings;
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Settings } from "lucide-react"; // Assuming you have this component
import DynamicFormField from "./ui/DynamicFormField";
import { Each } from "./each";
import RangeSliderInput from "./ui/RangeSliderInput";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
import { Input } from "./ui/input";

interface Model {
  id: string;
  name: string;
  description: string;
  modelType: string;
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

const ModelSettings: React.FC<ModelSettingsProps> = ({
  settings,
  model,
  onSettingsChange,
  showAdvancedSettings,
}) => {
  // console.log("model setting", model.settings);
  const [localSettings, setLocalSettings] =
    useState<Record<string, string | number>>(settings);
  const [selectedOptions, setSelectedOptions] = useState<string | null>(null);
  useEffect(() => {
    if (!model) return;

    const filterRelevantSettings = (
      allSettings: Record<string, any> = {},
      allowedKeys?: string[]
    ) => {
      if (!allowedKeys) return {};
      return Object.fromEntries(
        Object.entries(allSettings)
          .flatMap(([key, value]) =>
            typeof value === "object" && value !== null
              ? Object.entries(value).filter(([innerKey]) =>
                  allowedKeys.includes(innerKey)
                )
              : [[key, value]]
          )
          .filter(([key]) => allowedKeys.includes(key))
      );
    };

    const relevantSettings = filterRelevantSettings(
      model.modelType === "audio"
        ? model.settings.ModelAudioFalSettings
        : model.settings.ModelImageReplicateSettings,
      model.modelType === "audio"
        ? model.settings.falaudiosettings
        : model.settings.replicateimagesettings
    );

    setLocalSettings(relevantSettings);
  }, [model]);

  // const handleFieldChang = (name: string, value: any) => {
  //   console.log("name and values", name, value);
  //   const updatedSettings = { ...localSettings, [name]: value };
  //   console.log("updatedSettings", updatedSettings);

  //   setLocalSettings(updatedSettings);
  //   onSettingsChange(updatedSettings);
  // };

  // const handleTagClick = (opt: string) => {
  //   const updatedSelection = selectedOptions === opt ? null : opt; // toggle selection
  //   setSelectedOptions(updatedSelection); // update local state
  //   onSettingsChange({ voice: updatedSelection }); // pass as object to match expected type
  // };

  const handleFieldChange = (name?: string, value?: any, type?: string) => {
    
    let updatedSettings = { ...localSettings };

    // console.log(" let updatedSettings", updatedSettings);
    if (type === "select") {
      // For select/tag options, toggle selection
      const updatedSelection = selectedOptions === value ? null : value;
      setSelectedOptions(updatedSelection); // Update selected option
      updatedSettings = { ...updatedSettings, [name]: updatedSelection }; // Add to settings
    } else {
      // For other types (string, integer, float, boolean)
      updatedSettings = { ...updatedSettings, [name]: value };
    }
    // console.log(" after", updatedSettings);

    setLocalSettings(updatedSettings);
    onSettingsChange(updatedSettings);
  };

  const handleTagClick = (opt: string) => {
    const updatedSelection = selectedOptions === opt ? null : opt; // toggle selection
    setSelectedOptions(updatedSelection); // update local state
    onSettingsChange({ selectedTag: updatedSelection }); // pass as object to match expected type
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
  // console.log("model.settings",model.settings)

  const renderSettingInput = (setting: any) => {
    const { name, description, type, options, allowMultiple } = setting;

    switch (type) {
      case "integer":
      case "float":
        return (
          <div className="mb-4 w-full" key={name}>
            <RangeSliderInput
              key={name}
              setting={setting}
              value={model.settings[name]}
              onChange={handleFieldChange}
              // onChange={(value) => handleFieldChange(name, value)}
            />
          </div>
        );
      case "boolean":
        return (
          <div className="mb-4 flex items-center gap-2" key={name}>
            <Checkbox
              className="h-6 w-6"
              checked={model.settings[name] || false}
              // onCheckedChange={(checked) =>
              // setFormData((prev) => ({
              //   ...prev,
              //   settings: {
              //     ...prev.settings,
              //     [name]: checked,
              //   },
              // }))
              // }
              onCheckedChange={() => handleFieldChange()}
            />
            <div className="flex flex-col items-start">
              <Label className="text-lg">{name}</Label>
              {description && (
                <p className="italic text-sm text-yellow-400/[0.6] break-words whitespace-normal">
                  {description || "Click on an option to select it."}
                </p>
              )}
            </div>
          </div>
        );
      case "select":
        return (
          <div className="mb-4 w-full" key={name}>
            <div className="flex flex-col items-start">
              <Label className="text-lg">{name}</Label>
              {description && (
                <p className="italic text-sm text-yellow-400/[0.6] break-words whitespace-normal">
                  {description || "Click on an option to select it."}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2 mt-2">
              {options?.map((opt, index) => (
                <div
                  key={opt.id || index}
                  // onClick={() => {
                  //   const selected = options || [];
                  //   console.log("selected",selected)
                  //   const isSelected = selected.includes(opt);
                  //   console.log("isSelected",isSelected)

                  //   const updatedSelection = isSelected
                  //     ? selected.filter((item) => item !== opt)
                  //     :  opt;
                  //   console.log("updatedSelection",updatedSelection)

                  //     onSettingsChange(updatedSelection)
                  //   // setFormData((prev) => ({
                  //   //   ...prev,
                  //   //   settings: {
                  //   //     ...prev.settings,
                  //   //     [name]: allowMultiple
                  //   //       ? updatedSelection
                  //   //       : [opt],
                  //   //   },
                  //   // }));
                  // }}
                  onClick={() => handleFieldChange(name, opt, "select")}
                  className={`cursor-pointer border rounded-lg px-3 py-2 bg-gradient-to-br from-black/[0.3] via-black/[0.1] to-black/[0.4] break-normal whitespace-normal break-all ${
                    selectedOptions === opt
                      ? "bg-indigo-900 border-muted-foreground border-opacity-40 text-white"
                      : "bg-indigo-700"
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
            <div className="mb-4 w-full" key={name}>
              <div className="flex flex-col items-start">
                <Label className="text-lg">{name}ss</Label>
                {description && (
                  <p className="italic text-sm text-yellow-400/[0.6] break-words whitespace-normal">
                    {description || "Click on an option to select it."}
                  </p>
                )}
              </div>
              <Input
                type="text"
                name={name}
                value={model.settings[name] || ""}
                // onChange={handleFieldChange}
                onChange={(e) => handleFieldChange(name, e.target.value)}
              />
            </div>
          );
    }
  };

  const fieldConfigs: Record<string, FieldConfig> =
    model.modelType === "audio"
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
      {model.modelType && (
        <div className="grid grid-cols-1 gap-6">
          {/* {model.settings?.map((setting, i) => (
            <motion.div
              key={i}
              className="p-4 bg-indigo-800 rounded-xl shadow-lg"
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
          ))} */}
          {/* <Each
            of={model.settings || []} // ✅ Directly iterate over the array
            render={(setting, i) => ( 
              <motion.div
                key={i}
                className="p-4 bg-indigo-800 rounded-xl shadow-lg"
              >
                <label className="block text-lg font-semibold text-white mb-2">
                 
                  {setting.name}:
                </label>
                <DynamicFormField
                  setting={setting}
                  value={localSettings[setting] || ""}
                  config={setting || { type: "text" }}
                  onChange={handleFieldChange}
                />
              
              </motion.div>
            )}
          /> */}

          {model.settings?.map((setting, i) => {
            // Find matching config from fieldConfigs
            const matchingConfig = fieldConfigs[setting.name] || {
              type: "text",
            };

            return (
              <motion.div
                key={i}
                className="p-4 bg-indigo-800 rounded-xl shadow-lg"
              >
                {/* <label className="block text-lg font-semibold text-white mb-2">
                  {setting.name.replace(/_/g, " ")}:
                </label> */}
                <div key={setting.name}>{renderSettingInput(setting)}</div>
                {/* <DynamicFormField
                  setting={setting.name}
                  value={localSettings[setting.name] || ""}
                  config={matchingConfig} // Pass the correct config dynamically
                  onChange={handleFieldChange}
                /> */}
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default ModelSettings;
