import { Field } from "payload/types";

export const huggingfaceImageKeys: Field = {
  type: "group",
  name: "imagehuggingface",
  label: "Hugging Face Keys",
  admin: {
    description: "Add your Hugging Face keys",
    condition: (data) => {
      // console.log(data);
      return (
        data.type === "image" && data.provider.imageproviders === "huggingface"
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
