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



const Courses: CollectionConfig = {
  slug: "courses",
  admin: {
    useAsTitle: "title",
    group:"Community",
    defaultColumns: ["title", "status"],
  },

  access: {
    read: readAccess,
    create: adminsOrLoggedIn, 
    update: adminsOrLoggedIn, 
    delete: admins, 
  },
  upload :
  {
    disableLocalStorage : true,
    staticURL : '/courses' ,
    staticDir : 'courses',
    mimeTypes : [
      'application/pdf',
      'application/*'
    ],
  },
  fields: [
    {
      name: "title",
      label: "Title of your Course",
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
        label: "Cost for the course",
        type: "number", 
        required: true,
    },
    {
      name: "level",
      label: "Level of your course",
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
       label: "Upload attachments",
       type: "relationship",
       required: false,
       relationTo: "product_files",
       hasMany: true,
    },
    {
      name: "time",
      label: "Mention time required to complete your course",
      type: "text",
      required: false,
    },
    
  {
      name: 'pdf',
      label: 'Upload Course File (pdf format)',
      type: 'upload', // Use the 'upload' field type to handle file uploads
      relationTo: 'product_files', // You need a media collection to handle file uploads
      required: true,
      admin: {
        description: 'Upload a PDF file',
      },

    },
    {
      name: "user",
      type: "relationship",
      relationTo: "users",
      required: true,
    },
    {
      name: "createBy",
      label: "Created By",
      type: "text",
      admin: {
        position: "sidebar",
        readOnly: true,
      },
    },
    {
      name: "updatedBy",
      label: "Updated By",
      type: "text",
      admin: {
        position: "sidebar",
        readOnly: true,
      },
    },
   ],
  timestamps: true,
};


export default Courses;
