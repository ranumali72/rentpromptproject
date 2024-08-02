import { Access, CollectionConfig, FieldAccess, FieldHook } from "payload/types";
import adminsAndUser from "./access/adminAndUser";
import { anyone } from "../Blogs";
import { admins } from "../../access/admins";
import { checkRole } from "./checkRole";
import { customerProxy } from "./endpoints/customer";
import { addAuditLogs } from "../../hooks/auditlog";
import { loginAfterCreate } from "./hooks/loginAfterCreate";
import { PrimaryActionEmailHtml } from '../../../components/emails/PrimaryActionEmail'
import { publicProfile } from "./endpoints/publicProfile";
import { followDetails } from "../../endpoints/follow-details";
import { likesDetails } from "../../endpoints/likes-details";
import Dashboard from "@/payload/components/views/Dashboard";


// Access control for admin and user
// const adminsAndUser: Access = ({ req: { user } }) => {
//   if (user.role === "admin") return true;

//   return {
//     id: {
//       equals: user.id,
//     },
//   };
// };


// const userOrAdminAccess: FieldAccess = ({ req: { user }, id }) => {
//   if (user.role === "admin") return true;
//   return user.id === id;
// };

const userOrAdminAccess: FieldAccess = ({ req: { user }, id }) => {
  if (user && user.role === "admin") return true;
  
  if (user) {
    return user.id === id;
  }

  return false; // or handle the case when user is not authenticated
};



// Hook to set default birthdate to 18 years ago
const setDefaultBirthdate: FieldHook = ({ value, data, originalDoc }) => {
  if (!value && !originalDoc.age) {
    const today = new Date();
    const eighteenYearsAgo = new Date(
      today.getFullYear() - 18,
      today.getMonth(),
      today.getDate()
    );
    return eighteenYearsAgo.toISOString().split("T")[0];
  }
  return value;
};
const setDefaultUsername: FieldHook = ({ value, originalDoc }) => {
  if (!value && originalDoc.email) {
    const email = originalDoc.email;
    const username = email.split('@')[0];
    return username;
  }
  return value;
};

// Hook to calculate the total number of products a user has created
// const calculateProductListing: FieldHook = async ({ originalDoc, req }) => {
//   const products = await req.payload.find({
//     collection: 'products',
//     where: {
//       createdBy: {
//         equals: originalDoc.id
//       }
//     }
//   });

//   return products.totalDocs;
// };

// Users collection configuration
export const Users: CollectionConfig = {
  slug: "users",
  admin:{
    hidden: ({ user }) => user.role !== 'admin',
    group:"Admin",
    useAsTitle:'user_name'
  },
  auth:true,
  // auth: {
  //   verify: {
  //           generateEmailHTML: ({ token }) => {
  //             //return `<h1>hey<h1>`
  //             return PrimaryActionEmailHtml({
  //               actionLabel: "verify your account",
  //               buttonText: "Verify Account",
  //               href: `${process.env.NEXT_PUBLIC_SERVER_URL}/verify-email?token=${token}`
  //             })
  //           },
  //   },  
  // },
  access: {
    read: adminsAndUser,
    create: anyone,
    update: adminsAndUser,
    delete: admins,
    //admin: ({ req: { user } }) => checkRole( user),
  },
  // hooks: {
  //   beforeChange: [ addAuditLogs],
  //   afterChange: [loginAfterCreate],
  // },
  endpoints: [
    {
      path: '/follow-details/:userId',
      method: 'get',
      handler: followDetails,
    },
    {
      path: '/likes-details/:userId',
      method: 'get',
      handler: likesDetails,
    },
    {
      path: '/:teamID/customer',
      method: 'get',
      handler: customerProxy,
    },
    {
      path: '/:teamID/customer',
      method: 'patch',
      handler: customerProxy,
    },
    {
      path: '/:userID/details',
      method: 'get',
      handler: publicProfile,
    },
  ],
  fields: [
    {
      name: "user_name",
      type: "text",
      label: "User Name",
      hooks: {
        beforeChange: [setDefaultUsername],
      },
      admin: {
        condition: () => true,
      },
    },
    // {
    //   name: "coinBalance",
    //   type: "number",
    //   label: "Coins Balance",
    //   required: true,
    //   defaultValue: 0,
    //   // access: {
    //   //   read: true,
    //   //   create: true,
    //   // },
    //   admin: {
    //     // position: 'sidebar',
    //     readOnly: true
    //   },
    // },
    {
      name: "role",
      defaultValue: "user",
      required: true,
      type: "select",
      options: [
        { label: "Admin", value: "admin" },
        { label: "User", value: "user" },
      ],
      admin: {
        condition: () => true,
      },
      access: {
        update: admins,
      },
    },
    {
      name: "products",
      label: "Products",
      admin: {
        condition: () => false,
      },
      type: "relationship",
      relationTo: "products",
      hasMany: true,
    },
    {
      name: "product_files",
      label: "Product files",
      admin: {
        condition: () => false,
      },
      type: "relationship",
      relationTo: "product_files",
      hasMany: true,
    },
    {
      name: "purchases",
      label: "Purchases",
      type: "relationship",
      relationTo: "purchases",
      admin: {
        condition: () => false,
      },
      hasMany: true,
    },
    {
      name: 'bounties',
      label: 'Bounties',
      admin: {
        condition: () => false,
      },
      type: 'relationship',
      relationTo: 'bounties',
      hasMany: true,
    },
    {
      name: 'rapps',
      label: 'Spaces',
      type: 'relationship',
      relationTo: 'rapps',
      hasMany: true,
    },
    {
      name: "coinBalance",
      type: "number",
      label: "Coins Balance",
      required: true,
      defaultValue: 0,
      // access: {
      //   read: true,
      //   create: true,
      // },
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'createBy',
      label: 'Created By',
      type: 'text',
      admin: {
        condition: () => false,
        position: 'sidebar',
        readOnly: true
      },
    },
    {
      name: 'updatedBy',
      label: 'Updated By',
      type: 'text',
      admin: {
        condition: () => false,
        position: 'sidebar',
        readOnly: true
      },
    },
    {
      name: "skipSync",
      label: "Skip Sync",
      type: "checkbox",
      admin: {
        position: "sidebar",
        readOnly: true,
        hidden: true,
      },
    },
    {
      label: "Cart",
      name: "cart",
      type: "group",
      admin: {
        condition: () => false,
      },
      fields: [
        {
          name: "items",
          label: "Items",
          type: "array",
          interfaceName: "CartItems",
          fields: [
            {
              name: "product",
              type: "relationship",
              relationTo: "products",
            },
            {
              name: "quantity",
              type: "number",
              min: 1,
              admin: {
                condition: () => false,
              },
            },
          ],
        },
      ],
    },
    {
      name: "profileImage",
      type: "upload",
      relationTo: "media",
      admin: {
        condition: () => true,
      },
    },
    {
      name: "coverImage",
      type: "upload",
      relationTo: "media",
    },
    
    {
      name: "generalInformation",
      label: "General Information",
      type: "group",
      access: {
        update: userOrAdminAccess,
      },
      fields: [
        {
          name: "education",
          type: "text",
          label: "Education",
        },
        {
          name: "skills",
          type: "text",
          label: "Skills",
        },
        {
          name: "gender",
          type: "select",
          label: "Gender", 
          options: [
            { label: "Male", value: "Male" },
            { label: "Female", value: "Female" },
            { label: "Other", value: "Other" },
          ],
        },
        {
          name: "age",
          type: "number",
          label: "Birthdate",
          min: 1,
          max: 100,
          // hooks: {
          //   beforeChange: [setDefaultBirthdate],
          // },
        },
        {
          name: "profession",
          type: "text",
          label: "Profession",
        },
        {
          name: "workExperience",
          type: "text",
          label: "Work Experience",
        },
        {
          name: "interests",
          type: "text",
          label: "Interests",
        },
      ],
    },
    
    {
      name: "socialMediaLinks",
      label: "Social Media Links",
      type: "group",
      fields: [
        {
          name: "facebook",
          type: "text",
          label: "Facebook",
        },
        {
          name: "instagram",
          type: "text",
          label: "Instagram",
        },
        {
          name: "twitter",
          type: "text",
          label: "Twitter",
        },
        {
          name: "github",
          type: "text",
          label: "GitHub",
        },
        {
          name: "discord",
          type: "text",
          label: "Discord",
        },
      ],
    },
    {
      name: 'likes',
      type: 'array',
      fields: [
        {
          name: 'user',
          type: 'relationship',
          relationTo: 'users',
        },
      ],
      admin: {
        hidden: true,
      },
    },
    {
      name: 'following',
      type: 'array',
      fields: [
        {
          name: 'user',
          type: 'relationship',
          relationTo: 'users',
        },
      ],
      admin: {
        hidden: true,
      },
    },
    {
      name: "followers",
      type: "array",
      fields: [
        {
          name: "user",
          type: "relationship",
          relationTo: "users",
        },
      ],
      admin: {
        hidden: true,
      },
    },
    {
      name: "productListing",
      type: "number",
      label: "Product Listing",
      admin: {
        condition: () => false,
      },
      // hooks: {
      //   afterChange: [calculateProductListing],
      //   afterRead: [calculateProductListing],
      // },
    },
  ],
};
