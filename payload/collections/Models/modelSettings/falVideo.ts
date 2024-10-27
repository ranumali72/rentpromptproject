import { Field } from "payload/types";

export const falVideoSettings: Field = {
  type: "select",
  name: "falvideosettings",
  label: "Select Video Model Settings",
  options: [
    {label:"Seconds Start", value:"seconds_start"},
    {label:"Seconds Total", value:"seconds_total"},
    { label: "steps", value: "steps" },
  ],
  hasMany: true,
  required: false,
  admin: {
    condition: (data) =>
      data.type === "video" && data.provider.video === "falai",
    description: "Add settings to your video model",
  },
};
