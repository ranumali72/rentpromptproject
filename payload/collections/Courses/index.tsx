import { CollectionConfig } from "payload/types";
// //import { admins } from "../../access/admins";
// import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";
//import { slugField } from "../../fields/slug";
import update from "payload/dist/collections/operations/update";
import type { Access } from "payload/types";
import { admins } from "../../access/admins";
import { User } from '../../../server/payload-types'
import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";
import readAccess from "./access/readAccess";
import { BeforeChangeHook } from "payload/dist/collections/config/types";
import { addAuditLogs } from "./hooks/auditlog";
import { purchaseCourse } from "../../endpoints/purchaseCourse";
import beforeDeleteHook from "./hooks/beforeDelete";
import { Course_Types } from "../../../constants";


const Courses: CollectionConfig = {
  slug: "courses",
  admin: {
    useAsTitle: "title",
    group:"Community",
    defaultColumns: ["title", "status", "level"],
  },

  access: {
    read: readAccess,
    create: adminsOrLoggedIn, 
    update: adminsOrLoggedIn, 
    delete: adminsOrLoggedIn, 
  },

  endpoints: [
    {
      path: '/purchaseCourse',
      method: 'post',
      handler: purchaseCourse,
    },
  ],

  hooks: {
    beforeChange: [addAuditLogs],
    beforeDelete: [beforeDeleteHook],
  },
 
  fields: [
    {
      name: "title",
      label: "Title of the Course",
      type: "text",
      required: true,
    },
    {
      name: "description",
      label: "Short description about the course",
      type: "text", 
      required: true,
    },
    {
        name: "cost",
        label: "Course Price in Joule (1 rupee = 1 joule)",
        type: "number", 
        required: true,
    },
    {
      name: "level",
      label: "Level of the course",
      type: "select",
      defaultValue: "beginner",
      options: [
        {
          label: "Beginner",
          value: "beginner",
        },
        {
          label: "Intermediate",
          value: "intermediate",
        },
        {
          label: "Advance",
          value: "advance",
        },
      ],
    },
    {
      name: "status",
      label: "Course Status",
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
       name: "attachment",
       label: "Upload Course Thumbnail ",
       type: "relationship",
       required: false,
       relationTo: "media",
       hasMany: true,
       admin: {
        description: "Select Image which you want to display"
      }
    },
    {
      name: "time",
      label: "Mention time required to complete the course",
      type: "select",
      defaultValue: "1 week",
      options: [
        {
          label: "2 days",
          value: "2days",
        },
        {
          label: "4 days",
          value: "4days",
        },
        {
          label: "1 week",
          value: "1week",
        },
        {
          label: "2 week",
          value: "2week",
        },
        {
          label: "1 month",
          value: "1month",
        },
      ]
    },
    {
      name: "type",
      label: "Type",
      type: "select",
      hasMany: true,
      options: Course_Types.map(({ label, value }) => ({ label, value })),
      required: true,
    },
  {
      name: 'pdf',
      label: 'Upload Related Document (pdf format)',
      type: 'upload', // Use the 'upload' field type to handle file uploads
      relationTo: 'product_files', // You need a media collection to handle file uploads
      required: true,
      admin: {
        description: 'Upload Course file',
      },

    },
    {
      name: "user",
      type: "relationship",
      relationTo: "users",
      required: true,
      defaultValue: ({ user }) => {
        if (user) return user.id;
        return "";
      },
      hasMany: false,
      admin: {
        allowCreate: false,
        readOnly: true,
      },
    },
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


export default Courses;
