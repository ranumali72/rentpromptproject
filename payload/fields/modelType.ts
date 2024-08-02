import { Field } from "payload/types";

export const modelType: Field = {
  name: "modelType",
  type: "select",
  label: "Rent Application type",
  admin: {
    description: "Select the type of application type you want to rent",
  },
  defaultValue: "text",
  options: [
    {
      label: "Text Generation Application",
      value: "text",
    },
    {
      label: "Image Generation Application",
      value: "image",
    },
    // {
    //   label: "Music Generation Application",
    //   value: "music",
    // },
    // {
    //   label: "Video Generation Application",
    //   value: "video",
    // },
    // {
    //   label: "3D Generation Application",
    //   value: "3d",
    // },
  ],
  required: true,
};
