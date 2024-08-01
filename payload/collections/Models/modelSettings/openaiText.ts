import { Field } from "payload/types";

export const openaiTextSettings: Field = {
  type: "select",
  name: "openaitextsettings",
  label: "Select Text Model Settings",
  options: [
    { label: "Max tokens", value: "maxtokens" },
    { label: "Temperature", value: "temperature" },
    { label: "Stop Sequences", value: "stopsequences" },
    { label: "Streaming", value: "streaming" },
  ],
  hasMany: true,
  admin: {
    condition: (data) =>
      data.type === "text" && data.provider.text === "openai",
    description: "Add settings to your text model",
  },
};
