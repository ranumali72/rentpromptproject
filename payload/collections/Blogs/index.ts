import { CollectionConfig } from "payload/types";
import { addAuditLogs } from "./hooks/auditlog";
import { BLOG_TAGS } from "../../../constants";
import { slateEditor } from "@payloadcms/richtext-slate";
import { admins } from "../../access/admins";
import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";
import isAdminOrHasAccess from "./access/isAdminOrHasAccess";
import beforeDeleteHook from "./hooks/beforeDelete";
import fieldReadAccess from "../../access/fieldReadAccess";

export const Blogs: CollectionConfig = {
  slug: "blogs",
  admin: {
    useAsTitle: "title",
    group: "Community",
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
    delete: adminsOrLoggedIn,
  },

  hooks: {
    beforeChange: [addAuditLogs],
    beforeDelete: [beforeDeleteHook],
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
      label: "Give a brief of (30–40 words) synopsis of the blog.",
      required: true,
    },
    {
      name: "richText",
      label: "Write your blog",
      type: "richText",
      editor: slateEditor({}),
      required:true,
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
      admin:{
        description:"Status will be approved by admin only."
      }
    },
    {
      type: "checkbox",
      name: "needsApproval",
      label: "Send for Approval",
      admin: {
        description: "Mark this item as needing approval.",
        position: "sidebar",
      },
      defaultValue: false,
    },
    {
      name: "isFeatured",
      type: "checkbox",
      label: "Is Featured",
      defaultValue: false,
      admin:{
        description:"Highlight the blog in the list by marking it as featured.(Only Admin can edit)",
        // readOnly :true,
      },
      access: {
        read:fieldReadAccess,
        create:admins,
        update: admins,
      },
    },
    {
      name: "time",
      label: "Mention reading time for this blog (in mins)",
      type: "number",
      required: true,
    },
    {
      name: "images",
      type: "array",
      label: "Add thumbnail image for this blog",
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
      label: "Tag",
      type: "select",
      options: BLOG_TAGS.map(({ label, value }) => ({ label, value })),
      required: true,
      admin:{
        description: "Select tag best suitable for the blog for better user understanding."
      }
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
      access: {
        read:fieldReadAccess,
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
        read: ({ req: { user } }) => user?.role === "admin",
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
        read: ({ req: { user } }) => user?.role === "admin",
      },
      admin: {
        position: "sidebar",
        readOnly: true,
      },
    },
  ],
  timestamps: true,
};
