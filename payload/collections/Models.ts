import { Access, CollectionConfig } from "payload/types";
import { sampler } from "../blocks/sampler";
import { promptinstructions } from "../blocks/promptInstructions";
import { User } from "payload/dist/auth";

const isAdminOrHasAccessToImages =
  (): Access =>
  async ({ req }) => {
    const user = req.user as User | undefined;

    if (!user) return false;
    if (user.role === "admin") return true;

    return false;
  };

export const Models: CollectionConfig = {
  slug: "models",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "type", "url"],
    livePreview: {
      url: ({ data, documentInfo }) => {
        return `${process.env.PAYLOAD_PUBLIC_SITE_URL}/livepreview/${documentInfo.slug}?id=${data.id}`;
      },
    },
  },
  access: {
    create: () => true,
    read: () => true,
    update: () => true,
    delete: () => true,
  },
  fields: [
    {
      type: "text",
      name: "name",
      required: true,
    },
    {
      type: "select",
      name: "type",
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
    },
    {
      type: "group",
      name: "settings",
      admin: { position: "sidebar" },
      fields: [
        {
          type: "checkbox",
          name: "positivePrompts",
          label: "Positive Prompts",
        },
        {
          type: "checkbox",
          name: "negativePrompts",
          label: "Negative Prompts",
        },
        {
          type: "checkbox",
          name: "promptInstructions",
          label: "Prompt Instructions",
        },
      ],
    },
    {
      type: "text",
      name: "organisation",
      admin: {
        position: "sidebar",
      },
      required: true,
    },
    // {
    //   type: "text",
    //   name: "url",
    //   label: "Model URL",
    //   admin: {
    //     position: "sidebar",
    //   },
    //   required: true,
    // },

    // {
    //   type: "text",
    //   name: "iframe",
    //   admin: {
    //     position: "sidebar",
    //   },
    // },
    {
      type: "number",
      name: "contextLength",
      admin: {
        position: "sidebar",
      },
      required: true,
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Test",
          fields: [
            {
              type: "number",
              name: "testCost",
              label: "Test Computation Cost",
              required: true,
            },
            {
              required: true,
              type: "array",
              maxRows: 5,
              name: "testKeys",
              fields: [
                {
                  type: "text",
                  name: "key",
                  required: true,
                },
                {
                  type: "text",
                  name: "value",
                  required: true,
                },
              ],
            },
          ],
        },
        {
          label: "Prod",
          fields: [
            {
              type: "number",
              name: "prodCost",
              label: "Prod Computation Cost",
              required: true,
            },
            {
              type: "array",
              required: true,
              maxRows: 5,
              name: "prodKeys",
              fields: [
                {
                  type: "text",
                  name: "key",
                  required: true,
                },
                {
                  type: "text",
                  name: "value",
                  required: true,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
