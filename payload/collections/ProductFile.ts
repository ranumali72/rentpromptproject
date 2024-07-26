
import { Product } from '../../server/payload-types';
import { User } from '../../server/payload-types'
import { BeforeChangeHook } from 'payload/dist/collections/config/types'
import { Access, CollectionConfig } from 'payload/types'
import { PayloadRequest } from 'payload/types';
import { downloadFiles } from '../../routes/downloadFiles';
import { adminsOrLoggedIn } from '../access/adminsOrLoggedIn';


const addUser: BeforeChangeHook = ({ req, data }) => {
  const user = req.user as User | null
  return { ...data, user: user?.id }
}

// const yourOwnAndPurchased: Access = async({ req, doc }: { req: PayloadRequest, doc:Product }) => {
//   const user = req.user as User | null;
  

//   if (user?.role === 'admin') return true;
//   if (!user) return false;

//   console.log("yaha aaya ky?")

//   // Check if user owns the product
//   const { docs: products } = await req.payload.find({
//     collection: 'products',
//     depth: 0,
//     where: {
//       user: {
//         equals: user.id,
//       },
//     },
//   });

//   if (products.length > 0) {
//     const ownProductFileIds = products
//       .map((prod) => prod.product_files)
//       .flat();
      
//     return {
//       id: {
//         in: ownProductFileIds,
//       },
//     };
//   }

//   // Check if user has purchased the product
//   const { docs: purchases }:any = await req.payload.find({
//     collection: 'purchases',
//     depth: 2,
//     where: {
//       user: {
//         equals: user.id,
//       },
//     },
//   });

//   const purchasedProductFileIds = purchases
//     .map((purchase) => purchase.product.id)
//     .flat();

//   // console.log("products:", purchasedProductFileIds)
  
//   if (purchasedProductFileIds.includes('662f2ce95feffec563e12487')) {
//     return true;
//   }

//   return false;
// };

// export default yourOwnAndPurchased;

export const ProductFiles: CollectionConfig = {
  slug: 'product_files',
  admin: {
    hidden: ({ user }) => user.role !== 'admin',
    group:"Admin",
  },
  hooks: {
    beforeChange: [addUser],
  },
  access: {
    read: adminsOrLoggedIn,
    update: ({ req }) => req.user.role === 'admin',
    delete: ({ req }) => req.user.role === 'admin',
  },
 
  upload: {
    disableLocalStorage: true,
    staticURL: '/product_files',
    staticDir: 'product_files',
    mimeTypes: [
      'image/*',
      'font/*',
      'application/postscript',
      'text/*',
      'audio/*',
      'video/*',
      'application/*'
    ],
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        condition: () => false,
      },
      hasMany: false,
      required: true,
    },
  ],
}