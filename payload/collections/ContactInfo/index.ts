import { CollectionConfig } from "payload/types";
import { admins } from "../../access/admins";
import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";
import readAccess from "./access/readAccess";


export const ContactInfo: CollectionConfig = {
  slug: "contactInfo",
  admin: {
    useAsTitle: "email",
    defaultColumns: ["userName", "email"],
    group:"Admin",
    hidden: ({ user }) => user.role !== 'admin',
  },

  access: {
    read: readAccess, 
    create: () => true, 
    update: admins, 
    delete: admins, 
  },

  fields: [
    {
      name: "userName",
      label: "User Name",
      type: "text",
      // required: true,
    },
    {
      name: "email",
      type: "email", 
      label: "Email Address",
      // required: true,
    },
    {
      name: 'phoneNumber',
      type: 'number',
      label: "Phone Number",
      // required: true,
    },
    {
      name: "organizationName",
      label: "Organization Name",
      type: "text",
      // required: true,
    },
    {
      name: "query",
      type: "text",
      required: true,
      label: "Query",
    },
   ],
  timestamps: true,
};
