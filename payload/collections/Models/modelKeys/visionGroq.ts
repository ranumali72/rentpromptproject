import { Field } from "payload/types";

export const groqVisionKeys: Field = {
  type: "group",
  name: "visiongroq",
  label: "Groq Keys",
  admin: {
    description: "Add your Groq keys",
    condition: (data) => data.type === "vision" && data.provider.vision === "groq",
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

// {
//     type: "number",
//     name: "testCost",
//     label: "Test Computation Cost",
//     required: true,
//   },
