import { Field } from "payload/types";

export const imageSettings: Field = {
  type: "select",
  name: "image",
  label: "Select Image Model Settings",
  options: [
    // prompt will be default
    { label: "Negative Prompt", value: "negative_prompt" },
    { label: "Output Quality", value: "output_quality" },
    { label: "Aspect Ratio", value: "aspect_ratio" },
    { label: "Seed", value: "seed" },
  ],
  hasMany: true,
  required: true,
  admin: {
    condition: (data) => data.type === "image",
    description: "Add settings to your image model",
  },
};
