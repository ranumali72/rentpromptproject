import { CollectionConfig } from "payload/types";
import { modelType } from "../../fields/modelType";
import { listing } from "../../fields/list";
import { imageSettings } from "../../fields/settings/imageSettings";
import { textSettings } from "../../fields/settings/textSettings";
import { musicSettings } from "../../fields/settings/musicSettings";
import { threeDSettings } from "../../fields/settings/threeDSettings";
import { videoSettings } from "../../fields/settings/videoSettings";

export const Rapps: CollectionConfig = {
  slug: "rapps",
  versions: {
    drafts: true,
  },
  admin: {
    useAsTitle: "name",
    components: {
      // edit: {
      //   SaveButton: CustomSaveButton,
      // }
    },
    livePreview: {
      url: ({ data, documentInfo }) => {
        return `${process.env.PAYLOAD_PUBLIC_SITE_URL}/livepreview/${documentInfo.slug}?id=${data.id}`;
      },
    },
    defaultColumns: ["name", "description"],
  },
  access: {
    create: () => true,
    read: () => true,
    update: () => true,
    delete: () => true,
  },
  // versions: {
  //   drafts: true,
  // },
  fields: [
    ...listing,
    modelType,
    {
      type: "relationship",
      relationTo: "models",
      name: "model",
      label: "Prompt Model type",
      admin: {
        allowCreate: false,
        description: "Select the AI model",
      },
      access: { create: () => true, read: () => true, update: () => true },
      maxDepth: 4,
      filterOptions: ({ data }) => {
        return {
          type: {
            equals: data.modelType,
          },
        };
      },
    },
    {
      type: "row",
      fields: [
        textSettings,
        imageSettings,
        musicSettings,
        videoSettings,
        threeDSettings,
      ],
    },
  ],
};
