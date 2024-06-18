//import { PrimaryActionEmailHtml } from '../components/emails/PrimaryActionEmail'
import { CollectionConfig } from 'payload/types'
import type { Access } from 'payload/config'

const adminsAndUser: Access = ({ req: { user } }) => {
  if (user.role === 'admin') return true

  return {
    id: {
      equals: user.id,
    },
  }
}

export const anyone: Access = () => true

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
//   auth: {
//     verify: {
//       generateEmailHTML: ({ token }) => {
//         return PrimaryActionEmailHtml({
//           actionLabel: "verify your account",
//           buttonText: "Verify Account",
//           href: `${process.env.NEXT_PUBLIC_SERVER_URL}/verify-email?token=${token}`
//         })
//       },
//     },
//   },
  access: {
    read: anyone,
    create: adminsAndUser,
    update: ({ req }) => req.user.role === 'admin',
    delete: ({ req }) => req.user.role === 'admin',
  },
  // admin: {
  //   hidden: ({ user }) => user.role !== 'admin',
  //   defaultColumns: ['id'],
  // },
  fields: [
    {
      name: 'products',
      label: 'Products',
    //   admin: {
    //     condition: () => false,
    //   },
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
    },
    {
      name: 'product_files',
      label: 'Product files',
      admin: {
        condition: () => false,
      },
      type: 'relationship',
      relationTo: 'product_files',
      hasMany: true,
    },
    {
      name: 'role',
      defaultValue: 'user',
      required: true,

      type: 'select',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'User', value: 'user' },
      ],
    },
    {
      name: 'bounties',
      label: 'Bounties',
    //   admin: {
    //     condition: () => false,
    //   },
      type: 'relationship',
      relationTo: 'bounties',
      hasMany: true,
    },

    {
      name: "coinBalance",
      type: "number",
      label: "Coins Balance",
      defaultValue: 0,
      // access: {
      //   read: true,
      //   create: true,
      // },
      admin: {
        readOnly: true
      }
    },

    // {
    //   name: 'purchases',
    //   label: 'Purchases',
    //   type: 'relationship',
    //   relationTo: 'purchases',
    //   hasMany: true,
    //   // hooks: {
    //   //   beforeChange: [resolveDuplicatePurchases],
    //   // },
    // },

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
}