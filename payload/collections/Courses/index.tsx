import { CollectionConfig } from "payload/types";
// //import { admins } from "../../access/admins";
// import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";
//import { slugField } from "../../fields/slug";
import update from "payload/dist/collections/operations/update";
import type { Access } from "payload/types";
import { admins } from "../../access/admins";
import { User } from '../../../server/payload-types'
import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";

export const anyone: Access = () => true;

const Courses: CollectionConfig = {
  slug: "courses",
  admin: {
    useAsTitle: "title",
    group:"Community",
    defaultColumns: ["title", "status"],
  },
 auth:false,  //either make custom endpoints or use payload fetch method 

  access: {
    read: () => true,
    create: admins, 
    update: admins, 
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
    access: {
      create: admins,
      read: () => true,
      update: admins,
    },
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
    // {
    //   name: "images",
    //   type: "array",
    //   label: "Related images",
    //   minRows: 1,
    //   maxRows: 4,
    //   required: false,
    //   labels: {
    //     singular: "Image",
    //     plural: "Images",
    //   },
    //   fields: [
    //     {
    //       name: "image",
    //       type: "upload",
    //       relationTo: "media",
    //       required: true,
    //     },
    //   ],
    // },
    // {
    //   name: "user",
    //   type: "relationship",
    //   relationTo: "users",
    //   required: true
    // },
    // {
    //   name: "tags",
    //   label: "Tags",
    //   type: "select",
    //   hasMany: true,
    //   options: BLOG_TAGS.map(({ label, value }) => ({ label, value })),
    //   required: true,
    // },
 //   slugField(),
 {
    name: 'pdf',
    label: 'Upload Course File (pdf format)',
    type: 'upload', // Use the 'upload' field type to handle file uploads
    relationTo: 'media', // You need a media collection to handle file uploads
    required: true,
    admin: {
      description: 'Upload a PDF file',
    },
    // validate: (upload) => {
    //   if (upload && upload.mimeType !== 'application/pdf') {
    //     throw new Error('Please upload a valid PDF file');
    //   }
    // },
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

function checkRole(arg0: string[], user: any): boolean | Promise<boolean> {
  throw new Error("Function not implemented.");
}

export default Courses;
