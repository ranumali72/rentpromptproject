import { CollectionConfig, FieldAccess, FieldHook } from "payload/types";
import adminsAndUser from "./access/adminAndUser";
import { anyone } from "../../access/anyone";
import { admins } from "../../access/admins";
import { customerProxy } from "./endpoints/customer";
import { publicProfile } from "./endpoints/publicProfile";
import { followDetails } from "../../endpoints/follow-details";
import { likesDetails } from "../../endpoints/likes-details";
import Dashboard from "@/payload/components/views/Dashboard";
import { PrimaryActionEmailHtml } from "../../../components/emails/PrimaryActionEmail";
import { rappCount } from "./endpoints/rappCount";
import { productCount } from "./endpoints/productCount";

const userOrAdminAccess: FieldAccess = ({ req: { user }, id }) => {
  if (user && user.role === "admin") return true;
  if (user) {
    return user.id === id;
  }
  return false; // or handle the case when user is not authenticated
};

const setDefaultUsername: FieldHook = ({ value, data, originalDoc }) => {
  if (!value || value.trim() === "") {
    const email = data?.email || originalDoc?.email;
    if (email) {
      const username = email.split("@")[0];
      return username;
    }
  }
  return value;
};

// TODO: finish this function
// const setAge: FieldHook = ({ value, originalDoc }) => {
//   return 18;
// };

export const Users: CollectionConfig = {
  slug: "users",
  admin: {
    hidden: ({ user }) => user.role !== "admin",
    group: "Admin",
    useAsTitle: "user_name",
    defaultColumns: ["user_name", "email", "coinBalance"],
  },
  auth: {
        verify: {
          generateEmailHTML: ({ token }) => {
            return PrimaryActionEmailHtml({
              actionLabel: "verify your account",
              buttonText: "Verify Account",
              href: `${process.env.NEXT_PUBLIC_SERVER_URL}/verify-email?token=${token}`
            })
          },
        },
      },

  access: {
    read: adminsAndUser,
    create: anyone,
    update: adminsAndUser,
    delete: admins,
  },
  endpoints: [
    {
      path: "/follow-details/:userId",
      method: "get",
      handler: followDetails,
    },
    {
      path: "/likes-details/:userId",
      method: "get",
      handler: likesDetails,
    },
    {
      path: "/:teamID/customer",
      method: "get",
      handler: customerProxy,
    },
    {
      path: "/:teamID/customer",
      method: "patch",
      handler: customerProxy,
    },
    {
      path: "/:userID/details",
      method: "get",
      handler: publicProfile,
    },
    {
      path: "/getRappCount/:userID",
      method: "get",
      handler: rappCount,
    },
    {
      path: "/getProductCount/:userID",
      method: "get",
      handler: productCount,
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
    },
    {
      name: "coinBalance",
      type: "number",
      label: "Coins Balance",
      required: true,
      defaultValue: 0,
      access: {
        update: admins,
      },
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
      name: "rappsPurchases",
      label: "Rapps Purchases",
      type: "relationship",
      relationTo: "rappsPurchase",
      admin: {
        condition: () => false,
      },
      hasMany: true,
    },
    {
      name: "bounties",
      label: "Bounties",
      admin: {
        condition: () => false,
      },
      type: "relationship",
      relationTo: "bounties",
      hasMany: true,
    },
    {
      name: "rapps",
      label: "Spaces",
      type: "relationship",
      relationTo: "rapps",
      filterOptions: ({ data }) => {
        return {
          creator: {
            equals: data.id,
          },
        };
      },
      hasMany: true,
      admin: {
        hidden: true,
      },
    },
    {
      // TODO: we have to add default images in this
      name: "profileImage",
      type: "upload",
      relationTo: "media",
    },
    {
      // TODO: we have to add default images in this
      name: "coverImage",
      type: "upload",
      relationTo: "media",
    },
    {
      name: "genInfo",
      label: "General Information",
      type: "group",
      access: {
        update: userOrAdminAccess,
      },
      fields: [
        {
          // TODO: change its type later
          name: "education",
          type: "text",
          label: "Education",
        },
        {
          // TODO: change its type later
          name: "skills",
          type: "text",
          label: "Skills",
        },
        {
          name: "gender",
          type: "select",
          label: "Gender",
          hasMany: true,
          options: [
            { label: "Male", value: "male" },
            { label: "Female", value: "female" },
            { label: "Other", value: "other" },
          ],
        },
        {
          name: "age",
          type: "number",
          label: "Age",
          // min: 18,
          // defaultValue: 18,
          // required: true,
          // hooks: {
          //   beforeChange: [setAge],
          // },
        },
        {
          name: "profession",
          type: "text",
          label: "Profession",
        },
        {
          name: "workExperience",
          type: "number",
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
      name: "likes",
      type: "array",
      fields: [
        {
          name: "user",
          type: "relationship",
          relationTo: "users",
          required: true,
        },
      ],
      admin: {
        hidden: true,
      },
    },
    {
      name: "following",
      type: "array",
      fields: [
        {
          name: "user",
          type: "relationship",
          relationTo: "users",
          required: true,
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
          required: true,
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
    },
  ],
};
