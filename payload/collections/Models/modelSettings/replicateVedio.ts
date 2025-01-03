import { Field } from "payload/types";

export const replicateVedioSettings: Field = {
  type: "select",
  name: "replicatevideosettings",
  label: "Select Video Model Settings",
  options: [
    {label:" ", value:" "},
    {label:" ", value:" "},
    { label: " ", value: " " },
  ],
  hasMany: true,
  required: false,
  admin: {
    condition: (data) =>
      data.type === "video" && data.provider.video === "replicate",
    description: "Add settings to your video model",
  },
};
