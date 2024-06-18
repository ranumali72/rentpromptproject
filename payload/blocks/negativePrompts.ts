import { slateEditor } from "@payloadcms/richtext-slate";
import { Block } from "payload/types";

export const negativeprompt: Block = {
  slug: "negativeprompt",
  fields: [
    {
      // type: "text",
      name: "negative",
      type: "richText",
      // name: "prompt",
      label: "Negative",
      admin: {
        description: "Put any variables in [square brackets]",
      },
      required: true,
      editor: slateEditor({
        admin: {
          placeholder:
            "a cute minimalistic simple [hedgehog] side profile Clipart",
          // upload: {
          //   collections: {
          //     media: {
          //       fields: [
          //         {
          //           type: "richText",
          //           name: "caption",
          //           label: "Caption",
          //           editor: slateEditor({
          //             admin: {
          //               elements: [...elements],
          //               leaves: [...leaves],
          //             },
          //           }),
          //         },
          //         {
          //           type: "radio",
          //           name: "alignment",
          //           label: "Alignment",
          //           options: [
          //             {
          //               label: "Left",
          //               value: "left",
          //             },
          //             {
          //               label: "Center",
          //               value: "center",
          //             },
          //             {
          //               label: "Right",
          //               value: "right",
          //             },
          //           ],
          //         },
          //         {
          //           name: "enableLink",
          //           type: "checkbox",
          //           label: "Enable Link",
          //         },
          //         link({
          //           appearances: false,
          //           disableLabel: true,
          //           overrides: {
          //             admin: {
          //               condition: (_, data) => Boolean(data?.enableLink),
          //             },
          //           },
          //         }),
          //       ],
          //     },
          //   },
          // },
        },
      }),
    },
  ],
};
