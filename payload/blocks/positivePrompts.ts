import { Block } from "payload/types";
import { slateEditor } from "@payloadcms/richtext-slate";
import elements from "../fields/richText/elements";
import leaves from "../fields/richText/leaves";
import link from "../fields/link";
import { fixedPrompt } from "./fixedPrompt";
import { variablePrompt } from "./variablePrompt";

export const positivePrompt: Block = {
  slug: "positiveprompt",
  fields: [
    // {
    //   type: "richText",
    //   name: "prompt",
    //   label: "Prompt",
    //   admin: {
    //     description: "Put any variables in [square brackets]",
    //   },
    //   required: true,
    //   editor: slateEditor({
    //     admin: {
    //       placeholder:
    //         "a cute minimalistic simple [hedgehog] side profile Clipart",
    //       // upload: {
    //       //   collections: {
    //       //     media: {
    //       //       fields: [
    //       //         {
    //       //           type: "richText",
    //       //           name: "caption",
    //       //           label: "Caption",
    //       //           editor: slateEditor({
    //       //             admin: {
    //       //               elements: [...elements],
    //       //               leaves: [...leaves],
    //       //             },
    //       //           }),
    //       //         },
    //       //         {
    //       //           type: "radio",
    //       //           name: "alignment",
    //       //           label: "Alignment",
    //       //           options: [
    //       //             {
    //       //               label: "Left",
    //       //               value: "left",
    //       //             },
    //       //             {
    //       //               label: "Center",
    //       //               value: "center",
    //       //             },
    //       //             {
    //       //               label: "Right",
    //       //               value: "right",
    //       //             },
    //       //           ],
    //       //         },
    //       //         {
    //       //           name: "enableLink",
    //       //           type: "checkbox",
    //       //           label: "Enable Link",
    //       //         },
    //       //         link({
    //       //           appearances: false,
    //       //           disableLabel: true,
    //       //           overrides: {
    //       //             admin: {
    //       //               condition: (_, data) => Boolean(data?.enableLink),
    //       //             },
    //       //           },
    //       //         }),
    //       //       ],
    //       //     },
    //       //   },
    //       // },
    //     },
    //   }),
    // },
    {
      type: "blocks",
      name: "PromptType",
      label: "Select your prompt type",
      blocks: [fixedPrompt,variablePrompt],
      required: true,
    }
    // {
    //   type: "select",
    //   name: "positive",
    //   label: "Positive",
    //   options: [
    //     {
    //       label: "Fixed",
    //       value: "fixed",
    //     },
    //     {
    //       label: "Variable",
    //       value: "variable",
    //     },
    //   ],
    // },
    // {
    //   // type: "text",
    //   name: "fixed",
    //   admin: {
    //     condition: (_, data) => data?.positive === "fixed",
    //     description: "Put any variables in [square brackets]",
    //   },
    //   type: "richText",
    //   // name: "prompt",
    //   label: "Fixed",
    //   required: true,
    //   editor: slateEditor({
    //     admin: {
    //       placeholder:
    //         "a cute minimalistic simple [hedgehog] side profile Clipart",
    //       // upload: {
    //       //   collections: {
    //       //     media: {
    //       //       fields: [
    //       //         {
    //       //           type: "richText",
    //       //           name: "caption",
    //       //           label: "Caption",
    //       //           editor: slateEditor({
    //       //             admin: {
    //       //               elements: [...elements],
    //       //               leaves: [...leaves],
    //       //             },
    //       //           }),
    //       //         },
    //       //         {
    //       //           type: "radio",
    //       //           name: "alignment",
    //       //           label: "Alignment",
    //       //           options: [
    //       //             {
    //       //               label: "Left",
    //       //               value: "left",
    //       //             },
    //       //             {
    //       //               label: "Center",
    //       //               value: "center",
    //       //             },
    //       //             {
    //       //               label: "Right",
    //       //               value: "right",
    //       //             },
    //       //           ],
    //       //         },
    //       //         {
    //       //           name: "enableLink",
    //       //           type: "checkbox",
    //       //           label: "Enable Link",
    //       //         },
    //       //         link({
    //       //           appearances: false,
    //       //           disableLabel: true,
    //       //           overrides: {
    //       //             admin: {
    //       //               condition: (_, data) => Boolean(data?.enableLink),
    //       //             },
    //       //           },
    //       //         }),
    //       //       ],
    //       //     },
    //       //   },
    //       // },
    //     },
    //   }),
    // },
    // {
    //   // type: "text",
    //   name: "variable",
    //   admin: {
    //     condition: (_, data) => data?.positive === "variable",
    //     description: "Put any variables in [square brackets]",
    //   },
    //   type: "richText",
    //   // name: "prompt",
    //   label: "Variable",
    //   required: true,
    //   editor: slateEditor({
    //     admin: {
    //       placeholder:
    //         "a cute minimalistic simple [hedgehog] side profile Clipart",
    //       // upload: {
    //       //   collections: {
    //       //     media: {
    //       //       fields: [
    //       //         {
    //       //           type: "richText",
    //       //           name: "caption",
    //       //           label: "Caption",
    //       //           editor: slateEditor({
    //       //             admin: {
    //       //               elements: [...elements],
    //       //               leaves: [...leaves],
    //       //             },
    //       //           }),
    //       //         },
    //       //         {
    //       //           type: "radio",
    //       //           name: "alignment",
    //       //           label: "Alignment",
    //       //           options: [
    //       //             {
    //       //               label: "Left",
    //       //               value: "left",
    //       //             },
    //       //             {
    //       //               label: "Center",
    //       //               value: "center",
    //       //             },
    //       //             {
    //       //               label: "Right",
    //       //               value: "right",
    //       //             },
    //       //           ],
    //       //         },
    //       //         {
    //       //           name: "enableLink",
    //       //           type: "checkbox",
    //       //           label: "Enable Link",
    //       //         },
    //       //         link({
    //       //           appearances: false,
    //       //           disableLabel: true,
    //       //           overrides: {
    //       //             admin: {
    //       //               condition: (_, data) => Boolean(data?.enableLink),
    //       //             },
    //       //           },
    //       //         }),
    //       //       ],
    //       //     },
    //       //   },
    //       // },
    //     },
    //   }),
    // },
  ],
};

// {
//   "+ve":{
//     "fixed" -> 'text'
//     "variable" -> 'text'
//   }
//   "-ve"
// }
