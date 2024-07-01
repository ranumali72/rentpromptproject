import { Access, CollectionConfig, FieldAccess, FieldHook } from "payload/types";

// Access control for admin and user
// const adminsAndUser: Access = ({ req: { user } }) => {
//   if (user.role === "admin") return true;

//   return {
//     id: {
//       equals: user.id,
//     },
//   };
// };

const adminsAndUser: Access = ({ req: { user } }) => {
  if (user && user.role === "admin") return true;

  if (user) {
    return {
      id: {
        equals: user.id,
      },
    };
  }

  return false; // or handle the case when user is not authenticated
};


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
  auth: true,
  admin: {
    useAsTitle: "email",
  },
  access: {
    read: adminsAndUser,
    create: () => true,
    update: () => true,
    delete: () => true,
  },
  fields: [
    {
      name: "user_name",
      type: "text",
      label: "User Name",
      admin: {
        condition: () => true,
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
      hasMany: true,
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
      required: true,
      defaultValue: 0,
      // access: {
      //   read: true,
      //   create: true,
      // },
      admin: {
        readOnly: true
      }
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
    {
      label: "Cart",
      name: "cart",
      type: "group",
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
        update: ({ req }) => req.user.role === "admin",
      },
    },
    {
      name: "generalInformation",
      label: "General Information",
      type: "group",
      fields: [
        {
          name: "education",
          type: "text",
          label: "Education",
        },
        {
          name: "workExperience",
          type: "text",
          label: "Work Experience",
        },
        {
          name: "skills",
          type: "text",
          label: "Skills",
          access: {
            update: userOrAdminAccess,
          },
        },
        {
          name: "gender",
          type: "select",
          label: "Gender",
          options: [
            { label: "Male", value: "male" },
            { label: "Female", value: "female" },
            { label: "Other", value: "other" },
          ],
        },
        {
          name: "age",
          type: "date",
          label: "Birthdate",
          hooks: {
            beforeChange: [setDefaultBirthdate],
          },
        },
        {
          name: "profession",
          type: "text",
          label: "Profession",
        },
      ],
    },
    {
      name: "followers",
      type: "relationship",
      relationTo: "users",
      hasMany: true,
      label: "Followers",
    },
    {
      name: "following",
      type: "relationship",
      relationTo: "users",
      hasMany: true,
      label: "Following",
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
      name: "productListing",
      type: "number",
      label: "Product Listing",
      // hooks: {
      //   afterChange: [calculateProductListing],
      //   afterRead: [calculateProductListing],
      // },
    },
  ],
};
