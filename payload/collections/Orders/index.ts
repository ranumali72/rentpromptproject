import { CollectionConfig } from 'payload/types'
// import { admins } from '../../access/admins'
// import { adminsOrLoggedIn } from '../../access/adminsOrLoggedIn'
// import { adminsOrOrderedBy } from './access/adminsOrOrderedBy'
// import { clearUserCart } from './hooks/clearUserCart'
// import { populateOrderedBy } from './hooks/populateOrderedBy'
// import { updateUserPurchases } from './hooks/updateUserPurchases'
// import { LinkToPaymentIntent } from './ui/LinkToPaymentIntent'
// import { addAuditLogs } from '../../hooks/auditlog'
// import { checkout } from '../../endpoints/checkout'
import { buyCoins } from '../../endpoints/buy-coins'
// import { LinkToRazorPayIntent } from './ui/LinkToRazorPayIntent'

export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    useAsTitle: 'Your Orders',
    description:
      'A summary of all your orders on RentPrompts.',
  },
  access: {
    read: () => true,
    update: () => true,
    create: () => true,
    delete: () => true,
  },
//   hooks: {
//     beforeChange: [addAuditLogs],
//     afterChange: [updateUserPurchases, clearUserCart],
//   },
  endpoints: [
    // {
    //   path: '/checkout',
    //   method: 'get',
    //   handler: checkout,
    // },
    {
      path: '/buy-coins',
      method: 'post',
      handler: buyCoins,
    },
  ],
  fields: [
    {
      name: "totalCoins",
      label: "Total Coins Purchased (1 coin worth 1 Rupee)",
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
    {
      name: 'products',
      type: 'relationship',
      relationTo: 'products',
      required: false,
      hasMany: true,
    },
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
    {
      name: 'stripePaymentIntentID',
      label: 'Stripe Payment Intent ID',
      type: 'text',
      admin: {
        position: 'sidebar',
        // components: {
        //   Field: LinkToPaymentIntent,
        // },
      },
    },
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
        create: () => false,
        update: () => false,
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
      hooks: {
        // beforeChange: [populateOrderedBy],
      },
    },
    {
      name: 'createBy',
      label: 'Created By',
      type: 'text',
      admin: {
        position: 'sidebar',
        readOnly: true
      },
    },
    {
      name: 'updatedBy',
      label: 'Updated By',
      type: 'text',
      admin: {
        position: 'sidebar',
        readOnly: true
      },
    },
  ],
  timestamps: true,
}
