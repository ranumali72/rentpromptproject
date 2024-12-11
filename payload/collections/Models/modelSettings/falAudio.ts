import { Field } from "payload/types";

export const falAudioSettings: Field = {
  type: "select",
  name: "falaudiosettings",
  label: "Select Audio Model Settings",
  options: [
    {label:"Seconds Start", value:"seconds_start"},
    {label:"Seconds Total", value:"seconds_total"},
    { label: "steps", value: "steps" },
  ],
  hasMany: true,
  required: false,
  // admin: {
  //   condition: (data) =>
  //     data.type === "audio" && data.provider.audio === "falai",
  //   description: "Add settings to your audio model",
  // },
};
