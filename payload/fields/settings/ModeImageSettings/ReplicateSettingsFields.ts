import { Field } from "payload/types";

// Define individual fields
export const promptStrength: Field = {
  type: "number",
  name: "prompt_strength",
  label: "Prompt Strength",
  defaultValue: 0,
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("prompt_strength"),
  },
};

export const seed: Field = {
  type: "number",
  name: "seed",
  label: "Seed",
  defaultValue: 0,
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("seed"),
  },
};

export const outputQuality: Field = {
  type: "number",
  name: "output_quality",
  label: "Output Quality",
  defaultValue: 0,
  max: 100,
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("output_quality"),
  },
};

export const cfg: Field = {
  type: "number",
  name: "cfg",
  label: "CFG",
  defaultValue: 0,
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("cfg"),
  },
};

export const steps: Field = {
  type: "number",
  name: "steps",
  label: "Steps",
  defaultValue: 0,
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("steps"),
  },
};

export const aspectRatio: Field = {
  type: "select",
  name: "aspect_ratio",
  label: "Aspect Ratio",
  defaultValue: "1_1",
  options: [
    { label: "1:1", value: "1_1" },
    { label: "16:9", value: "16_9" },
    { label: "21:9", value: "21_9" },
    { label: "2:3", value: "2_3" },
    { label: "3:2", value: "3_2" },
    { label: "4:5", value: "4_5" },
    { label: "5:4", value: "5_4" },
    { label: "9:16", value: "9_16" },
    { label: "9:21", value: "9_21" },
  ],
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("aspect_ratio"),
  },
};

export const outputFormat: Field = {
  type: "select",
  name: "output_format",
  label: "Output Format",
  defaultValue: "png",
  options: [
    { label: "webp", value: "webp" },
    { label: "jpg", value: "jpg" },
    { label: "png", value: "png" },
  ],
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("output_format"),
  },
};

export const upscale: Field = {
  type: "number",
  name: "upscale",
  label: "Upscale",
  defaultValue: 2,
  min: 1,
  max: 10,
  required: false,
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("upscale"),
  },
};

export const faceUpsample: Field = {
  type: "checkbox",
  name: "face_upsample",
  label: "Face Upsample",
  defaultValue: true,
  required: false,
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("face_upsample"),
  },
};

export const backgroundEnhance: Field = {
  type: "checkbox",
  name: "background_enhance",
  label: "Background Enhance",
  defaultValue: true,
  required: false,
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("background_enhance"),
  },
};

export const codeformerFidelity: Field = {
  type: "number",
  name: "codeformer_fidelity",
  label: "Codeformer Fidelity",
  defaultValue: 0.5,
  min: 0,
  max: 1,
  required: false,
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("codeformer_fidelity"),
  },
};

// Export all fields as an array
export const ReplicateSettingsFields: Field[] = [
  promptStrength,
  seed,
  outputQuality,
  cfg,
  steps,
  aspectRatio,
  outputFormat,
  upscale,
  faceUpsample,
  backgroundEnhance,
  codeformerFidelity,
];
