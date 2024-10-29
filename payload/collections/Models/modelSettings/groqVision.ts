import { Field } from "payload/types";

export const groqVisionSettings: Field = {
  type: "select",
  name: "groqvisionsettings",
  label: "Select Vision Model Settings",
  options: [
    { label: "Max tokens", value: "maxtokens" },
    { label: "Temperature", value: "temperature" },
    { label: "Stop Sequences", value: "stopsequences" },
    { label: "Streaming", value: "streaming" },
  ],
  hasMany: true,
  admin: {
    condition: (data) =>
      data.type === "vision" && data.provider.vision === "groq",
    description: "Add settings to your vision model",
  },
};
