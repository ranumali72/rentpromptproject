import { CollectionConfig , Access, PayloadRequest} from "payload/types";
import { truncate } from "fs";
import { BOUNTY_TAGS, Bounty_Type } from "../../../constants";
import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";
import { admins } from "../../access/admins";
import { adminsOrLoggedUser } from "../../access/adminsOrLoggedUser";
import { User } from '../../../server/payload-types'
import { anyone } from "../../access/anyone";
import beforeDeleteHook from "./hooks/beforeDelete";
import afterDeleteHook from "./hooks/afterDelete";
import readAccess from "./hooks/readAccess";
import { purchaseBounty } from "../../endpoints/purchaseBounty";
import { BeforeChangeHook } from "payload/dist/collections/config/types";
import { addAuditLogs } from "./hooks/auditlog";

const addUser: BeforeChangeHook = ({ req, data, operation}) => {
  const user = req.user as User | null
  if (operation === 'create' && req.user) {
    return { ...data, user: user?.id } 
}
}

const isAdminOrUserAccess =
    (): Access =>
    ({ req: { user: _user } }) => {
      const user = _user as User | undefined
  
      if (!user) return false
      if (user.role === 'admin') return true
  
      const userBountyIDs = (user.bounties || []).reduce<
        Array<string>
      >((acc, bounty) => {
        if (!bounty) return acc
        if (typeof bounty === 'string') {
          acc.push(bounty)
        } else {
          acc.push(bounty.id)
        }
  
        return acc
      }, [])
  
      return {
        id: {
          in: userBountyIDs,
        },
      }
    }

export const Bounties: CollectionConfig = {
  slug: "bounties",
  admin: {
    useAsTitle: "title",
    group:"Community",
    defaultColumns: ["title", "status"],
  },
  access: {
    read: readAccess,
    create: adminsOrLoggedIn,
    update: isAdminOrUserAccess(),
    delete: isAdminOrUserAccess(),
  },
  hooks: {
    beforeChange: [addAuditLogs, addUser],
    afterChange: [purchaseBounty],
    beforeDelete: [beforeDeleteHook],
    afterDelete: [afterDeleteHook]
  },

  fields: [
    {
      name: "title",
      label: "Title of Bounty",
      type: "text",
      required: true,
    },
    {
      name: "content", // required
      type: "textarea", // required
      label: "Write about your requirements",
      required: true,
    },
    {
      name: "completionDate", // required
      type: "date", // required
      label: "Completion Date",
      required: true,
    },
    {
      name: "status",
      label: "Bounty Status",
      type: "select",
      defaultValue: "pending",
      access: {
        create: admins,
        read: () => true,
        update: admins,
      },
      options: [
        {
          label: "Pending verification",
          value: "pending",
        },
        {
          label: "Approved",
          value: "approved",
        },
        {
          label: "Denied",
          value: "denied",
        },
      ],
    },
    {
      name: "estimatedPrice",
      label: "Enter your estimated price",
      type: "number",
      min: 0,
      required: true,
      access: {
        create: adminsOrLoggedUser,
        read: () => true,
        update: admins,
      },
    },
    {
      name: "bountyType",
      label: "Bounty Related To",
      type: "select",
      defaultValue: "AI",
      options: Bounty_Type.map(({ label, value }) => ({ label, value })),
      required: true,
    },
    {
      name: "product_files",
      label: "Upload attachments",
      type: "relationship",
      required: false,
      relationTo: "product_files",
      hasMany: false,
    },
    
    // {
    //   name: 'images',
    //   type: 'array',
    //   label: 'Related images',
    //   fields: [
    //     {
    //       name: 'image',
    //       type: 'upload',
    //       relationTo: 'media',
    //       required: true,
    //     },
    //   ],
    // },

    {
      name: "tags",
      label: "Tags",
      type: "select",
      hasMany: true,
      options: BOUNTY_TAGS.map(({ label, value }) => ({ label, value })),
      required: false,
    },
    
    {
      name: "user",
      type: "relationship",
      relationTo: "users",
      required: true,
      access: {
        update: admins,
      },
      admin: {
        condition: () => false,
      }
    },
    {
      name: "applicants",
      label: "Applied Users",
      type: "array",
      required: false,
      access:{
         update:() => true,
      },
      admin: {
        readOnly: true,
      },
      fields: [
        {
          name: "userId",
          label: "User IDs",
          type: "relationship",
          relationTo: 'users'
        },
        {
          name: "linkedin",
          label: "Linkedin ID",
          type: "text",
          access: {
            read: ({ req: { user } }) => user?.role === 'admin',
          },
        },
        {
            name: "phone",
            label: "Phone Number",
            type: "number",
            access: {
              read: ({ req: { user } }) => user?.role === 'admin',
            },
        },
        {
          name: "approach",
          label: "Approach",
          type: "text",
        },
      ],
    },
    
    // slugField(),
    {
      name: "createdBy",
      label: "Created By",
      type: "text",
      access: {
        read: ({ req: { user } }) => user?.role === 'admin',
      },
      admin: {
        position: "sidebar",
        readOnly: true,
      },
    },
    {
      name: "updatedBy",
      label: "Updated By",
      type: "text",
      access: {
        read: ({ req: { user } }) => user?.role === 'admin',
      },
      admin: {
        position: "sidebar",
        readOnly: true,
      },
    },
  ],
  timestamps: true,
};


