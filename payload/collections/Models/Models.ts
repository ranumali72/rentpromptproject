import { CollectionConfig } from "payload/types";
import { textProviders } from "./modelProviders/text";
import { imageProviders } from "./modelProviders/image";
import { replicateTextSettings } from "./modelSettings/replicatetext";
import { replicateImageSettings } from "./modelSettings/replicateimage";
import { groqTextKeys } from "./modelKeys/textGroq";
import { replicateTextKeys } from "./modelKeys/textReplicate";
import { replicateImageKeys } from "./modelKeys/imageReplicate";
import { groqTextSettings } from "./modelSettings/groqtext";
import { openaiTextSettings } from "./modelSettings/openaiText";
import { openaiTextKeys } from "./modelKeys/textopenai";
import { Settings } from "lucide-react";
import Commission from "../Rapps/components/commision";
import { ModelImageReplicateSettings } from "../../fields/settings/ModeImageSettings/ModelImageReplicateSettings";
import { videoProviders } from "./modelProviders/video";
import { falaiVideoKeys } from "./modelKeys/videoFalAi";
import { ModelVideoFalSettings } from "../../fields/settings/ModelVideoSettings/ModelVideoFalSettings";
import { falVideoSettings } from "./modelSettings/falVideo";
import { groqVisionSettings } from "./modelSettings/groqVision";
import { visionProviders } from "./modelProviders/vision";
import { groqVisionKeys } from "./modelKeys/visionGroq";
import { audioProviders } from "./modelProviders/audio";
import Model from "@/components/Model";
import { falAudioSettings } from "./modelSettings/falAudio";
import {  replicatevideosettings } from './modelSettings/replicateVideo';
import { ModelAudioFalSettings } from "../../fields/settings/ModelAudioSettings/ModelAudioFalSettings";
import { falaiAudioKeys } from "./modelKeys/audioFalAi";
import { replicateVedioKeys } from "./modelKeys/vedioReplicate";

export const Models: CollectionConfig = {
  slug: "models",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "type", "description"],
    group: "Admin",
    livePreview: {
      url: ({ data, documentInfo }) => {
        return `${process.env.PAYLOAD_PUBLIC_SITE_URL}/livepreview/${documentInfo.slug}?id=${data.id}`;
      },
    },
    hidden: ({ user }) => user.role !== "admin",
  },
  endpoints: [
    {
      path: "/livepreview/:id",
      method: "get",
      handler: async (req, res) => {
        const id = req.params.id;
        const model = await req.payload.findByID({ collection: "models", id });
        // console.log("model from api", model);
        res.send({
          name: model.name,
          description: model.description,
          modelType: model.type,
          cost: model.cost,
          commission: model.commision,
          ModelImageReplicateSettings: model.ModelImageReplicateSettings,
          provider: model.provider,
          settings: model.settings,
          examples: model.examples,
          createdAt: model.createdAt,
          updatedAt: model.updatedAt,
        });
      },
    },
  ],
  fields: [
    // model name
    {
      type: "text",
      name: "name",
      label: "Model Name",
      required: true,
      admin: {
        placeholder: "Enter name of your model",
      },
    },
    // model description
    {
      type: "textarea",
      name: "description",
      label: "Model Description",
      required: true,
      admin: { placeholder: "About the model" },
    },
    // model type
    {
      name: "type",
      type: "select",
      label: "Model Type",
      admin: { description: "Select type of your model" },
      defaultValue: "text",
      options: [
        {
          label: "Text Model",
          value: "text",
        },
        {
          label: "Image Model",
          value: "image",
        },
        {
          label: "Audio Model",
          value: "audio",
        },
        {
          label: "Video Model",
          value: "video",
        },
        {
          label:"Vision Model",
          value:"vision",
        }
        // {
        //   label: "3D Model",
        //   value: "threed",
        // },
      ],
      required: true,
    },
    {
      type: "number",
      name: "cost",
      label: "Computation Cost",
      required: true,
    },
    {
      type: "number",
      name: "commision",
      label: "Commision",
      required: true,
    },
    // model provider
    {
      type: "group",
      name: "provider",
      admin: { description: "Select the provider hosting your model" },
      label: "Model Provider",
      fields: [textProviders, imageProviders,videoProviders,visionProviders,audioProviders], //, video, music, threed],
    },
    
    //model images  
    {
      name: "modelImage",
      type: "array",
      label: "Add model image here ( can you also add model generated images).",
      // minRows: 1,
      // maxRows: 4,
      required: true,
      labels: {
        singular: "Image",
        plural: "Images",
      },
      fields: [
        {
          name: "image",
          type: "upload",
          relationTo: "media",
          required: true,
        },
      ],
    },

    //model organization
    {
      type: "textarea",
      name: "organization",
      label: "Model Organization",
      required: true,
      admin: { placeholder: "About the model organization." },
    },
    //model organization logo 
    {
      name: "organizationImage",
      type: "array",
      label: "Add model organization logo here.",
      // minRows: 1,
      // maxRows: 4,
      required: true,
      labels: {
        singular: "Image",
        plural: "Images",
      },
      fields: [
        {
          name: "image",
          type: "upload",
          relationTo: "media",
          required: true,
        },
      ],
    },

    //isFeature
     {
         name: "isFeatured",
         type: "checkbox",
         label: "Is Featured",
         defaultValue: false,
         //required: true,
         admin: {
           description:
             "Do you want to highlight the model by marking it as featured.",
         },
      },



    // model settings
    {
      type: "group",
      name: "settings",
      admin: { description: "Select the settings that apply to your model" },
      label: "Model Settings",
      fields: [
        groqTextSettings,
        groqVisionSettings,
        openaiTextSettings,
        replicateTextSettings,
        replicateImageSettings,
        replicatevideosettings,
        falVideoSettings,
        falAudioSettings,
        ModelImageReplicateSettings,
        ModelVideoFalSettings,
        ModelAudioFalSettings,
      ],
    },
    
    {
      type: "checkbox",
      name: "enablePrompt",
      label: "Allow user to send prompt as Input",
      admin: {
        description: "User will be able to give image as input to your Rapp",
        // condition: (data) => data.modelType === "image",
      },
      defaultValue: false,
      required: true,
    },
    {
      type: "checkbox",
      name: "imageinput",
      label: "Allow user to send image as Input",
      admin: {
        description: "User will be able to give image as input to your Rapp",
        // condition: (data) => data.modelType === "image",
      },
      defaultValue: false,
      required: true,
    },
    // model examples
    {
      type: "array",
      name: "examples",
      label: "Prompt Examples",
      fields: [
        {
          type: "text",
          name: "example",
          label: "Example Prompt",
          required: true,
          admin: {
            placeholder: "your prompt",
          },
        },
      ],
    },
    // model keys
    {
      type: "group",
      name: "keys",
      label: "Model Keys",
      fields: [
        {
          type: "ui",
          name: "text",
          admin: {
            components: { Field: () => "Please select a model provider" },
            condition: (data) => !data.provider.text && !data.provider.image && !data.provider.video && !data.provider.vision && !data.provider.audio,
          },
        },
        groqTextKeys,
        groqVisionKeys,
        replicateTextKeys,
        openaiTextKeys,
        // huggingfaceTextKeys,
        replicateImageKeys,
        replicateVedioKeys,
        falaiVideoKeys,
        falaiAudioKeys,
        // huggingfaceImageKeys,
      ],
    },
  ],
};
