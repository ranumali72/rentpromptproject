import { CollectionConfig } from 'payload/types'
import { buyCoins } from '../../endpoints/buy-coins'
import { admins } from '../../access/admins'
import readAccess from './access/readAccess'


export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    useAsTitle: 'status',
    group:"User",
    description:
      'A summary of all your orders on RentPrompts.',
    defaultColumns: ['status','totalCoins', 'totalBasePrice', 'total', 'paymentMethod']
  },
  access: {
    read: readAccess,
    update: admins,
    create: admins,
    delete: admins,
  },
  
  endpoints: [
    {
      path: '/buy-coins',
      method: 'post',
      handler: buyCoins,
    },
  ],
  fields: [
    {
      name: "totalCoins",
      label: "Total Coins Purchased",
      type: "number",
      min: 1,
      required: true
    },
    {
      name: "totalBasePrice",
      label: "Toal Price of Coins Purchased",
      type: "number",
      min: 1,
      required: true
    },
    {
      name: 'total',
      label: "Total Amount Paid",
      type: 'number',
      required: true,
      min: 0,
    },
    {
      name: "tax",
      type: "number",
      label: "Total Tax Paid",
      min: 0,
      required: false,
    },
    // {
    //   name: 'products',
    //   type: 'relationship',
    //   relationTo: 'products',
    //   required: false,
    //   hasMany: true,
    // },
    {
      name: "paymentMethod",
      label: "Payment Method used",
      type: 'select',
      admin: {
        position: 'sidebar',
      },
      defaultValue: "RAZORPAY",
      options: [
        {
          label: "RAZORPAY",
          value: "RAZORPAY",
        },
        {
          label: "PHONEPE",
          value: "PHONEPE",
        },
      ]
    },
    {
      name: 'paymentId',
      type: 'relationship',
      relationTo: 'paymentdetails',
      maxDepth: 1
    },
    // {
    //   name: 'stripePaymentIntentID',
    //   label: 'Stripe Payment Intent ID',
    //   type: 'text',
    //   admin: {
    //     position: 'sidebar',
    //     // components: {
    //     //   Field: LinkToPaymentIntent,
    //     // },
    //   },
    // },
    {
      name: 'razorPayOrderId',
      label: 'Razor Payment Intent ID',
      type: 'text',
      admin: {
        position: 'sidebar'
      },
    },
    {
      name: 'status',
      label: 'Payment Status',
      type: 'select',
      admin: {
        position: 'sidebar',
      },
      defaultValue: "init",
      options: [
        {
          label: "Initiated",
          value: "init",
        },
        {
          label: "Pending Payment",
          value: "pending",
        },
        {
          label: "Completed",
          value: "completed",
        },
        {
          label: "Rejected",
          value: "rejected",
        }
      ]
    },
    {
      name: '_isPaid',
      type: 'checkbox',
      defaultValue: false,
      access: {
        // read: admins,
        read: () => true,
        create: admins,
        update: admins,
      },
      admin: {
        hidden: true,
      },
      required: true,
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'createdBy',
      label: 'Created By',
      type: "text",
      access: {
        read: ({ req: { user } }) => user?.role === 'admin', // Only admins can see
      },
      hasMany: false,
      admin: {
        position: 'sidebar',
      },
    },
  ],
  timestamps: true,
}
