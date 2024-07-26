import { CollectionConfig } from 'payload/types'
import { buyCoins } from '../../endpoints/buy-coins'
import { admins } from '../../access/admins'
import readAccess from './access/readAccess'
import { addAuditLogs } from '../../access/auditlog'
import { BeforeChangeHook } from 'payload/dist/collections/config/types'
import { User } from '@/server/payload-types'

const addUser: BeforeChangeHook = ({ req, data, operation}) => {
  const user = req.user as User | null
  if (operation === 'create' && req.user) {
    return { ...data, user: user?.id } 
}
}


export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    useAsTitle: 'Your Orders',
    group:"User",
    description:
      'A summary of all your orders on RentPrompts.',
  },
  access: {
    read: readAccess,
    update: admins,
    create: admins,
    delete: admins,
  },

  hooks: {
    beforeChange: [addAuditLogs, addUser],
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
      admin: {
        condition: () => false,
      },
    },
    {
      name: 'createdBy',
      label: 'Created By',
      type: 'text',
      access: {
        read: ({ req: { user } }) => user?.role === 'admin', // Only admins can see
      },
      admin: {
        position: 'sidebar',
        readOnly: true
      },
    },
    {
      name: 'updatedBy',
      label: 'Updated By',
      type: 'text',
      access: {
        read: ({ req: { user } }) => user?.role === 'admin', // Only admins can see
      },
      admin: {
        position: 'sidebar',
        readOnly: true
      },
    },
  ],
  timestamps: true,
}
