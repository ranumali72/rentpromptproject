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
import { BeforeChangeHook } from "payload/dist/collections/config/types";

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

  access: {
    read: isAdminOrHasAccess,
    create: adminsOrLoggedIn, 
    update: adminsOrLoggedIn, 
    delete: admins, 
  },

 hooks: {
   beforeChange: [addAuditLogs]
 },
  fields: [
    {
      name: "title",
      label: "Title of the Blog",
      type: "text",
      required: true,
    },
    {
      name: "content",
      type: "textarea", 
      label: "Write your blog description.",
      required: true,
    },
    // {
    //   name: 'dateOnly',
    //   type: 'date',
    //   admin: {
    //     date: {
    //       pickerAppearance: 'dayOnly',
    //       displayFormat: 'd MMM yyy',
    //     },
    //   },
    // },
    {
      name:"richText",
      type: 'richText',
      editor: slateEditor({
      })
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
    //  {
    //    name: "product_files",
    //    label: "Upload attachments",
    //    type: "relationship",
    //    required: false,
    //    relationTo: "product_files",
    //    hasMany: false,
    // },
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
    
    {
      name: "tags",
      label: "Tags",
      type: "select",
      hasMany: true,
      options: BLOG_TAGS.map(({ label, value }) => ({ label, value })),
      required: true,
    },

    {
      name: "user",
      type: "relationship",
      relationTo: "users",
      required: true,
      defaultValue: ({ user }) => {
        if (user) return user.id;
        return "";
      },
      hasMany: false,
      admin: {
        allowCreate: false,
        readOnly: true,
      },
    },
    
    {
      name: "createdBy",
      label: "Created By",
      type: "text",
      access: {
        read: ({ req: { user } }) => user?.role === 'admin',
      },
      admin: {
        position: "sidebar",
        readOnly: true,
      },
    },
    {
      name: "updatedBy",
      label: "Updated By",
      type: "text",
      access: {
        read: ({ req: { user } }) => user?.role === 'admin',
      },
      admin: {
        position: "sidebar",
        readOnly: true,
      },
    },
   
    // {
    //   name:"publishDate",
    //   label: "Publish Date",
    //   type: "date"
    // },
   ],
  timestamps: true,
};

