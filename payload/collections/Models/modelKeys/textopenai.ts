import { Field } from "payload/types";

export const openaiTextKeys: Field = {
  type: "group",
  name: "textopenai",
  label: "OpenAI Keys",
  admin: {
    description: "Add your OpenAI keys",
    condition: (data) =>
      data.type === "text" && data.provider.text === "openai",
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
          label: "Api key",
          name: "testapikey",
          admin: {
            placeholder: "apiKey",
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
          label: "Api key",
          name: "prodapikey",
          admin: {
            placeholder: "apiKey",
          },
          required: true,
        },
      ],
    },
  ],
};
