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
      url: "http://localhost:3001",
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
      type: "text",
      name: "url",
      label: "Model URL",
      admin: {
        position: "sidebar",
      },
      required: true,
    },
    {
      type: "text",
      name: "organisation",
      admin: {
        position: "sidebar",
      },
      required: true,
    },
    {
      type: "text",
      name: "iframe",
      admin: {
        position: "sidebar",
      },
      required: true,
    },
    // {
    //   type: "group",
    //   name: "settings",
    //   fields: [
    //     {
    //       type: "checkbox",
    //       name: "positivePrompts",
    //       label: "Positive Prompts",
    //     },
    //     {
    //       type: "checkbox",
    //       name: "negativePrompts",
    //       label: "Negative Prompts",
    //     },
    //     {
    //       type: "checkbox",
    //       name: "sampler",
    //       label: "Sampler",
    //     },
    //   ],
    // },
    // {
    //   name: "form",
    //   type: "relationship",
    //   relationTo: "forms",
    //   required: true,
    // },
  ],
};
