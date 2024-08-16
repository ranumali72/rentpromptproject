import type { CollectionConfig } from "payload/types";
import { anyone } from "../../access/anyone";
import { admins } from "../../access/admins";

export const Wallet: CollectionConfig = {
  slug: "wallet",
  admin: {
    useAsTitle: "packageName",
    defaultColumns: ["packageName", "numberOfCoins", "isTopUp"],
    group: "Admin",
    hidden: ({ user }) => user.role !== "admin",
  },
  access: {
    read: anyone,
    create: admins,
    update: admins,
    delete: admins,
  },
  fields: [
    {
      name: 'commisionFrom',
      label: 'Commision From',
      type: 'select',
      required: true,
      admin: {
        position: 'sidebar',
        // readOnly: true,
      },
      options: [
        {
          label: 'Rapps Purchase',
          value: 'rapps',
        },
        {
          label: 'Assets Purchase',
          value: 'assets',
        },
        {
          label: 'Course Purchase',
          value: 'course',
        },
        {
          label: 'Bounty Purchase',
          value: 'bounty',
        },
      ],
    },
    {
      name: "totalComputeCostReceived",
      type: "number",
      label: "Total Compute Cost Received",
      required: true,
      defaultValue: 0,
    },
    {
      name: "totalCommisionReceived",
      type: "number",
      label: "Total Commision Received",
      required: true,
      defaultValue: 0,
    },
    
  ],
  timestamps: true,
};
