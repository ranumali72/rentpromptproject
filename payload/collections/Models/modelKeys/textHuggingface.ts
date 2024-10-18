import { Field } from "payload/types";

export const huggingfaceTextKeys: Field = {
  type: "group",
  name: "texthuggingface",
  label: "Hugging Face Keys",
  admin: {
    description: "Add your Hugging Face keys",
    condition: (data) => {
      // console.log(data);
      return (
        data.type === "text" && data.provider.textproviders === "huggingface"
      );
    },
  },
  fields: [
    {
      type: "collapsible",
      label: "Test Keys",
      fields: [],
    },
    {
      type: "collapsible",
      label: "Prod Keys",
      fields: [],
    },
  ],
};
