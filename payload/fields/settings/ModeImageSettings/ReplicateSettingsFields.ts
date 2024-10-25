import { Field } from "payload/types";

// Define the group for each numeric field with its min and max values
export const promptStrengthGroup: Field = {
  type: "group",
  name: "prompt_strength_group",
  label: "Prompt Strength Settings",
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("prompt_strength"),
  },
  fields: [
    {
      type: "number",
      name: "prompt_strength",
      label: "Prompt Strength",
      defaultValue: 0,
      required: true,
    },
    {
      type: "number",
      name: "prompt_strength_min",
      label: "Prompt Strength Minimum",
      defaultValue: 0,
      required: true,
    },
    {
      type: "number",
      name: "prompt_strength_max",
      label: "Prompt Strength Maximum",
      defaultValue: 100,
      required: true,
    },
  ],
};

export const seedGroup: Field = {
  type: "group",
  name: "seed_group",
  label: "Seed Settings",
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("seed"),
  },
  fields: [
    {
      type: "number",
      name: "seed",
      label: "Seed",
      defaultValue: 0,
      required: true,
    },
    {
      type: "number",
      name: "seed_min",
      label: "Seed Minimum",
      defaultValue: 0,
      required: true,
    },
    {
      type: "number",
      name: "seed_max",
      label: "Seed Maximum",
      defaultValue: 100,
      required: true,
    },
  ],
};

export const outputQualityGroup: Field = {
  type: "group",
  name: "output_quality_group",
  label: "Output Quality Settings",
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("output_quality"),
  },
  fields: [
    {
      type: "number",
      name: "output_quality",
      label: "Output Quality",
      defaultValue: 0,
      required: true,
    },
    {
      type: "number",
      name: "output_quality_min",
      label: "Output Quality Minimum",
      defaultValue: 0,
      required: true,
    },
    {
      type: "number",
      name: "output_quality_max",
      label: "Output Quality Maximum",
      defaultValue: 100,
      required: true,
    },
  ],
};

export const cfgGroup: Field = {
  type: "group",
  name: "cfg_group",
  label: "CFG Settings",
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("cfg"),
  },
  fields: [
    {
      type: "number",
      name: "cfg",
      label: "CFG",
      defaultValue: 0,
      required: true,
    },
    {
      type: "number",
      name: "cfg_min",
      label: "CFG Minimum",
      defaultValue: 0,
      required: true,
    },
    {
      type: "number",
      name: "cfg_max",
      label: "CFG Maximum",
      defaultValue: 100,
      required: true,
    },
  ],
};

export const stepsGroup: Field = {
  type: "group",
  name: "steps_group",
  label: "Steps Settings",
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("steps"),
  },
  fields: [
    {
      type: "number",
      name: "steps",
      label: "Steps",
      defaultValue: 0,
      required: true,
    },
    {
      type: "number",
      name: "steps_min",
      label: "Steps Minimum",
      defaultValue: 1,
      required: true,
    },
    {
      type: "number",
      name: "steps_max",
      label: "Steps Maximum",
      defaultValue: 100,
      required: true,
    },
  ],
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

export const upscaleGroup: Field = {
  type: "group",
  name: "upscale_group",
  label: "Upscale Settings",
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("upscale"),
  },
  fields: [
    {
      type: "number",
      name: "upscale",
      label: "Upscale",
      defaultValue: 2,
      required: true,
    },
    {
      type: "number",
      name: "upscale_min",
      label: "Upscale Minimum",
      defaultValue: 1,
      required: true,
    },
    {
      type: "number",
      name: "upscale_max",
      label: "Upscale Maximum",
      defaultValue: 10,
      required: true,
    },
  ],
};

export const codeformerFidelityGroup: Field = {
  type: "group",
  name: "codeformer_fidelity_group",
  label: "Codeformer Fidelity Settings",
  admin: {
    condition: (data) =>
      data?.settings?.replicateimagesettings?.includes("codeformer_fidelity"),
  },
  fields: [
    {
      type: "number",
      name: "codeformer_fidelity",
      label: "Codeformer Fidelity",
      defaultValue: 0.5,
      required: false,
    },
    {
      type: "number",
      name: "codeformer_fidelity_min",
      label: "Codeformer Fidelity Minimum",
      defaultValue: 0,
      required: false,
    },
    {
      type: "number",
      name: "codeformer_fidelity_max",
      label: "Codeformer Fidelity Maximum",
      defaultValue: 1,
      required: false,
    },
  ],
};

// Export all groups as an array
export const ReplicateSettingsFields: Field[] = [
  promptStrengthGroup,
  seedGroup,
  outputQualityGroup,
  cfgGroup,
  stepsGroup,
  upscaleGroup,
  codeformerFidelityGroup,
  aspectRatio,
  outputFormat,
];
