import { CollectionConfig } from "payload/types";
// //import { admins } from "../../access/admins";
// import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";
//import { slugField } from "../../fields/slug";
 import { addAuditLogs } from "./hooks/auditlog";
 import { BLOG_TAGS } from "../../../constants";
import update from "payload/dist/collections/operations/update";
import { slateEditor } from '@payloadcms/richtext-slate';
import type { Access } from "payload/types";
import { admins } from "../../access/admins";
import { User } from '../../../server/payload-types'
import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";
import isAdminOrHasAccess from "./access/isAdminOrHasAccess";

export const anyone: Access = () => true;


export const Blogs: CollectionConfig = {
  slug: "blogs",
  admin: {
    useAsTitle: "title",
    group:"Community",
    defaultColumns: ["title", "status"],
    livePreview: {
      url: ({ data, documentInfo }) => {
        return `${process.env.PAYLOAD_PUBLIC_SITE_URL}/livepreview/${documentInfo.slug}?id=${data.id}`;
      },
    },
  },
 auth:false,  //either make custom endpoints or use payload fetch method 

  access: {
    read: isAdminOrHasAccess,
    create: admins, 
    update: admins, 
    delete: admins, 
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
      name: "content",
      type: "textarea", 
      label: "Write your blog content",
      required: true,
    },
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
    access: {
      create: admins,
      read: () => true,
      update: admins,
    },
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
    {
      name:"richText",
      type: 'richText',
      editor: slateEditor({
      })
    },
   ],
  timestamps: true,
};

function checkRole(arg0: string[], user: any): boolean | Promise<boolean> {
  throw new Error("Function not implemented.");
}
