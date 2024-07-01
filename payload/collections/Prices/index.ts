

import type { CollectionConfig } from "payload/types";
// import { admins } from "../../access/admins";

export const Prices: CollectionConfig = {
  slug: "prices",
  admin: {
    useAsTitle: "packageName",
    defaultColumns: ['packageName'],
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true
  },
  fields: [
    {
        name: 'packageName',
        type: 'text',
        label: 'Name of the Package',
        required: true
    },
    {
        name: 'numberOfCoins',
        type: 'number',
        label: 'Number of Coins',
        required: true,
    },
    {
      name: 'priceInDollars',
      type: 'number',
      label: 'Price in Dollars',
      // required: true,
    },
    {
      name: 'isTopUp',
      type: 'checkbox',
      label: 'Is Top Up',
      defaultValue: false,
      required: true
    },
    {
        name: 'rate',
        type: 'number',
        label: 'Rate of a single coin in Rupees',
        required: true,
    },
    {
        name: 'tax',
        type: 'number',
        label: 'Tax (GST) in percentages',
        required: true,
        defaultValue: 18
    },
    {
        name: 'discount',
        type: 'number',
        label: 'Discount of the Package',
        defaultValue: 0,
        required: true
    },
    {
        name: 'active',
        type: 'checkbox',
        label: 'Activate',
        defaultValue: false,
        required: true
    },
    {
      name: 'benefits',
      type: 'textarea',
      label: 'Benefits',
      required: false,
    }
  ],
  timestamps: true
};
