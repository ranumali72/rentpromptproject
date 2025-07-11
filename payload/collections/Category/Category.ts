import { CollectionConfig, PayloadRequest } from "payload/types";
// import adminsAndUser from "";
import { anyone } from "../../access/anyone";
import { admins } from "../../access/admins";
import readAccess from "./access/readAccess";
import { addAuditLogs } from "../globalHooks/auditlog";
import { purgeCloudflareCache } from "../../../utils/purgeCloudflare";

export const Category: CollectionConfig = {
  slug: "category",
  admin: {
    hidden: ({ user }) => user.role !== "admin",
    group: "Admin",
    useAsTitle: "label",
  },
  access: {
    read: readAccess,
    create: admins,
    update: admins,
    delete: admins,
  },
  hooks:{
    afterRead: [
      ({ req }) => {
        const { res } = req as PayloadRequest & { res?: Response };
        if (res) {
          res.setHeader('Cache-Control', 'public, max-age=0, s-maxage-172800, stale-while-revalidate=60');
        }
      },
    ],
    beforeChange:[addAuditLogs],
    afterChange: [
      async ({ doc }:any) => {
        await purgeCloudflareCache([
          '/api/category?limit=0',
        ]);
      },
    ],
    afterDelete: [
      async ({ doc }:any) => {
        await purgeCloudflareCache([
          '/api/category?limit=0',
        ]);
      },
    ]
  },
  fields: [
    {
      name: "label",
      type: "text",
      required: true,
      label: "Category Name",
    },
    {
      name: "value",
      type: "text",
      label: "Category Value",
      required: true,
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
};
