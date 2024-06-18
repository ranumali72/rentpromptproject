import { Field } from "payload/types";

export const listing: Field[] = [
  // type: "row",
  // // label: "List your App",
  // admin: {
  //   // description: "List your new GenAI app in one-click",
  // },
  // // name: "listing",
  // fields: [
  {
    type: "text",
    name: "name",
    label: "Name",
    admin: {
      description: "Suggest a title for this prompt Application",
      placeholder: "Funky Sticker Generator",
    },
    required: true,
  },
  {
    type: "textarea",
    name: "description",
    label: "Description",
    admin: {
      description: `Describe what your prompt does to a potential buyer.
        A more detailed description will increase your sales.`,
      placeholder: "Create amazing stickers",
    },
    required: true,
  },
  {
    label: "Estimated Price",
    name: "price",
    type: "number",
    admin: {
      description:
        "What do you think the price of this prompt should as per Cycle",
    },
    required: true,
  },
  {
    name: 'images',
    type: 'array',
    label: 'Rent images',
    minRows: 1,
    maxRows: 4,
    required: true,
    labels: {
      singular: 'Image',
      plural: 'Images',
    },
    fields: [
      {
        name: 'image',
        type: 'upload',
        relationTo: 'media',
        required: true,
      },
    ],
  },
];