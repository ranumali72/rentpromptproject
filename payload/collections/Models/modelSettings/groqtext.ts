import { Field } from "payload/types";

export const groqTextSettings: Field = {
  type: "select",
  name: "groqtextsettings",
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
      data.type === "text" && data.provider.text === "groq",
    description: "Add settings to your text model",
  },
};
