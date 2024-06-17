import type { CollectionConfig } from "payload/types";
// import { admins } from "../../access/admins";

export const Purchases: CollectionConfig = {
  slug: "purchases",
  admin: {
    useAsTitle: "title",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "purchaseType",
      label: "Purchase Type",
      type: "select",
      admin: {
        position: "sidebar",
      },
      options: [
        {
          label: "Bounty Purchase",
          value: "bounty",
        },
        {
          label: "Assets Purchase",
          value: "assets",
        },
        {
            label: "Gig Hire",
            value: "hire",
        },
        {
            label: "App on Rent",
            value: "rapp",
        },
      ],
    },
    {
        name: 'products',
        label: 'Products Purchased',
        type: 'array',
        fields: [
          {
            name: 'product',
            type: 'relationship',
            relationTo: 'products',
            required: true,
          },
          {
            name: 'quantity',
            type: 'number',
            min: 1,
            max: 1
          },
          {
            name: 'coinsUsed',
            type: 'number',
            min: 1,
          },
        ],
    },
    {
        name: 'bountiesPurchased',
        label: 'Bounties Purchased',
        type: 'array',
        fields: [
          {
            name: 'bounty',
            type: 'relationship',
            relationTo: 'bounties',
            required: true,
          },
          {
            name: 'quantity',
            type: 'number',
            min: 1,
            max: 1
          },
          {
            name: 'coinsUsed',
            type: 'number',
            min: 1,
            max: 1
          },
        ],
    },
  ],
};
