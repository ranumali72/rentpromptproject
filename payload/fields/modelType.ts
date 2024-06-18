import { Field } from "payload/types";

export const modelType: Field = {
  name: "modelType",
  type: "select",
  label: "Prompt Application type",
  admin: {
    description: "Select the type of prompt type you want to rent",
  },
  defaultValue: "text",
  options: [
    {
      label: "Text",
      value: "text",
    },
    {
      label: "Music",
      value: "music",
    },
    {
      label: "Video",
      value: "video",
    },
    {
      label: "Image",
      value: "image",
    },
    {
      label: "Three D",
      value: "3d",
    },
  ],
  required: true,
};
