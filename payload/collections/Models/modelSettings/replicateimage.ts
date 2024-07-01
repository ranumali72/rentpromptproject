import { Field } from "payload/types";

export const replicateImageSettings: Field = {
  type: "select",
  name: "replicateimagesettings",
  label: "Select Image Model Settings",
  options: [
    { label: "Output Quality", value: "output_quality" },
    { label: "Aspect Ratio", value: "aspect_ratio" },
    { label: "Seed", value: "seed" },
    { label: "cfg", value: "cfg" },
    { label: "steps", value: "steps" },
    { label: "Output Format", value: "output_format" },
    { label: "Prompt Strength", value: "prompt_strength" },
  ],
  hasMany: true,
  required: true,
  admin: {
    condition: (data) =>
      data.type === "image" && data.provider.image === "replicate",
    description: "Add settings to your image model",
  },
};
