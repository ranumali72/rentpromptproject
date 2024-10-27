import { Field } from "payload/types";

export const falaiAudioKeys: Field = {
  type: "group",
  name: "audiofalai",
  label: "FalAI Keys",
  admin: {
    description: "Add your FalAI keys",
    condition: (data) =>
      data.type === "audio" && data.provider.audio === "falai",
  },
  fields: [
    {
      type: "collapsible",
      label: "Test Keys",
      fields: [
        {
          type: "text",
          name: "testname",
          label: "Model Name",
          admin: { placeholder: "model name" },
          required: true,
        },
        {
          type: "text",
          label: "FalAI Api Token",
          name: "testapikey",
          admin: {
            placeholder: "FALAI_API_TOKEN",
          },
          required: true,
        },
      ],
    },
    {
      type: "collapsible",
      label: "Prod Keys",
      fields: [
        {
          type: "text",
          name: "prodname",
          label: "Model Name",
          admin: { placeholder: "model name" },
          required: true,
        },
        {
          type: "text",
          label: "FalAI Api Token",
          name: "prodapikey",
          admin: {
            placeholder: "FALAI_API_TOKEN",
          },
          required: true,
        },
      ],
    },
  ],
};
