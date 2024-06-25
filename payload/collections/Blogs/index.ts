import { CollectionConfig } from "payload/types";
// //import { admins } from "../../access/admins";
// import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";
//import { slugField } from "../../fields/slug";
 import { addAuditLogs } from "./hooks/auditlog";
 import { BLOG_TAGS } from "../../../constants";
import update from "payload/dist/collections/operations/update";
import { slateEditor } from '@payloadcms/richtext-slate';
import type { Access } from "payload/types";

// import { buildConfig } from 'payload/config';
// import { lexicalEditor } from '@payloadcms/richtext-lexical';
// import {
//   BlocksFeature,
//   LinkFeature,
//   UploadFeature,
//   lexicalEditor
// } from '@payloadcms/richtext-lexical'
// import { Banner } from '../blocks/Banner'
// import { CallToAction } from '../blocks/CallToAction'


export const anyone: Access = () => true

export const Blogs: CollectionConfig = {
  slug: "blogs",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "status"],
  },
 auth:false,  //either make custom endpoints or use payload fetch method 

  access: {
    read: () => true,
    create: () => true, //admin only
    update: () => true, //admin only 
    delete: () => true, //admin only 
  },

 hooks: {
   beforeChange: [addAuditLogs]
 },
  fields: [
    {
      name: "title",
      label: "Title of Blog",
      type: "text",
      required: true,
    },
    {
      name: "content", // required
      type: "textarea", // required
      label: "Write your blog content",
      required: true,
    },
     //field for date
    {
      name: 'dateOnly',
      type: 'date',
      admin: {
        date: {
          pickerAppearance: 'dayOnly',
          displayFormat: 'd MMM yyy',
        },
      },
    },
    {
      name: "status",
      label: "Blog Status",
      type: "select",
      defaultValue: "pending",
    //   access: {
    //     create: admins,
    //     read: admins,
    //     update: admins,
    //   },
      options: [
        {
          label: "Pending verification",
          value: "pending",
        },
        {
          label: "Approved",
          value: "approved",
        },
        {
          label: "Denied",
          value: "denied",
        },
      ],
    },
     {
       name: "product_files",
       label: "Upload attachments",
       type: "relationship",
       required: false,
       relationTo: "product_files",
       hasMany: false,
    },
    //filed for reading time 
    {
      name: "time",
      label: "Mention time required to read",
      type: "text",
      required: true,
    },
    {
      name: "images",
      type: "array",
      label: "Related images",
      minRows: 1,
      maxRows: 4,
      required: false,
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
    {
      name: "user",
      type: "relationship",
      relationTo: "users",
      required: true
    },
    {
      name: "tags",
      label: "Tags",
      type: "select",
      hasMany: true,
      options: BLOG_TAGS.map(({ label, value }) => ({ label, value })),
      required: true,
    },
 //   slugField(),
    {
      name: "createBy",
      label: "Created By",
      type: "text",
      admin: {
        position: "sidebar",
        readOnly: true,
      },
    },
    {
      name: "updatedBy",
      label: "Updated By",
      type: "text",
      admin: {
        position: "sidebar",
        readOnly: true,
      },
    },
    //new field (editor) - slate rich text 
    {
      name:"blog",
      type: 'richText',
      // Pass the Slate editor here and configure it accordingly
      editor: slateEditor({
        // admin: {
        //   elements: [
        //     // customize elements allowed in Slate editor here
        //   ],
        //   leaves: [
        //     // customize leaves allowed in Slate editor here
        //   ]
        // }
      })
    },
//     //new field - lexical rich text editot
// {
//   name :"lexical",
//   type: 'richText',
//   editor: lexicalEditor({
//     features: ({ defaultFeatures }) => [
//       ...defaultFeatures,
//       LinkFeature({
//         // Example showing how to customize the built-in fields
//         // of the Link feature
//         fields: [
//           {
//             name: 'rel',
//             label: 'Rel Attribute',
//             type: 'select',
//             hasMany: true,
//             options: ['noopener', 'noreferrer', 'nofollow'],
//             admin: {
//               description:
//                 'The rel attribute defines the relationship between a linked resource and the current document. This is a custom link field.',
//             },
//           },
//         ],
//       }),
//       UploadFeature({
      //   collections: {
      //     uploads: {
      //       // Example showing how to customize the built-in fields
      //       // of the Upload feature
      //       fields: [
      //         {
      //           name: 'caption',
      //           type: 'richText',
      //           editor: lexicalEditor(),
      //         },
      //       ],
      //     },
      //   },
      // }),
      // This is incredibly powerful. You can re-use your Payload blocks
      // directly in the Lexical editor as follows:
//       BlocksFeature({
//         blocks: [
//           Banner,
//           CallToAction,
//         ],
//       }),
//     ]
//   })
// }

//     //ends
   ],
  timestamps: true,
};

function checkRole(arg0: string[], user: any): boolean | Promise<boolean> {
  throw new Error("Function not implemented.");
}
