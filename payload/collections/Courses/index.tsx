import { CollectionConfig } from "payload/types";
import { admins } from "../../access/admins";
import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";
import readAccess from "./access/readAccess";
import { addAuditLogs } from "./hooks/auditlog";
import { purchaseCourse } from "../../endpoints/purchaseCourse";
import beforeDeleteHook from "./hooks/beforeDelete";
import { Course_Types } from "../../../constants";
import fieldReadAccess from "../../access/fieldReadAccess";
import autoGenerateSlug from "./hooks/generateSlug";
import { purgeCloudflareCache } from "../../../utils/purgeCloudflare";

const Courses: CollectionConfig = {
  slug: "courses",
  admin: {
    useAsTitle: "title",
    group: "Academy",
    defaultColumns: ["title", "status", "level", "cost"],
    hidden: ({ user }) => user.role !== "admin",
  },

  access: {
    read: readAccess,
    create: adminsOrLoggedIn,
    update: adminsOrLoggedIn,
    delete: adminsOrLoggedIn,
  },

  endpoints: [
    {
      path: "/purchaseCourse",
      method: "post",
      handler: purchaseCourse,
    },
  ],

  hooks: {
    beforeChange: [addAuditLogs],
    // Remove sensitive nested fields from public reads
    afterRead: [
      ({ doc, req }: any) => {
        const sanitizeMedia = (m: any) => {
          if (m && typeof m === 'object') {
            if ('user' in m) delete m.user;
          }
          return m;
        };

        try {
          if (doc?.instructor?.image) {
            doc.instructor.image = sanitizeMedia(doc.instructor.image);
          }
          if (Array.isArray(doc?.attachment)) {
            doc.attachment = doc.attachment.map((item: any) =>
              typeof item === 'object' ? sanitizeMedia(item) : item
            );
          }
          if (doc?.coursePDF) {
            doc.coursePDF = sanitizeMedia(doc.coursePDF);
          }
          // Extra safety: never expose creator relationship on public API
          if (!req?.user || req.user.role !== 'admin') {
            if ('user' in doc) delete doc.user;
          }
        } catch {}
        return doc;
      },
    ],
    afterChange: [
      async ({ doc }:any) => {
        await purgeCloudflareCache([
          '/api2/courses',
        ]);
      },
    ],
    beforeDelete: [beforeDeleteHook],
    afterDelete: [
      async ({ doc }:any) => {
        await purgeCloudflareCache([
          '/api2/courses',
        ]);
      },
    ]
  },

  fields: [
    {
      name: "title",
      label: "Course Title",
      type: "text",
      required: true,
      admin: {
        description: "Title of the Course",
      },
      index: true,
    },
   
    {
      name: "description",
      label: "Course Description",
      type: "richText",
      required: true,
      admin: {
        description:
          "Detailed description about the course by which user will get clear understanding about the course.",
      },
      index: true,
    },
    {
      name: "shortDescription",
      label: "Short Description",
      type: "textarea",
      required: true,
      maxLength: 300,
      admin: {
        description: "Brief description for preview cards (max 300 characters)",
      },
    },
    {
      name: "whatYouWillLearn",
      label: "What You Will Learn",
      type: "array",
      required: true,
      minRows: 3,
      fields: [
        {
          name: "point",
          label: "Learning Point",
          type: "text",
          required: true,
        },
      ],
      admin: {
        description: "List key learning outcomes (minimum 3 points)",
      },
    },
    {
      name: "prerequisites",
      label: "Prerequisites",
      type: "array",
      required: true,
      minRows: 3,
      maxRows: 4,
      fields: [
        {
          name: "point",
          label: "Prerequisite",
          type: "text",
          required: true,
        },
      ],
      admin: {
        description: "List 3-4 prerequisites or skills required before taking this course",
      },
    },
    {
      name: "instructor",
      label: "Lead Instructor Information",
      type: "group",
      fields: [
        {
          name: "name",
          label: "Instructor Name",
          type: "text",
          required: true,
        },
        {
          name: "bio",
          label: "Short Bio",
          type: "textarea",
          required: true,
          maxLength: 500,
          admin: {
            description: "Brief bio of the lead instructor (max 500 characters)",
          },
        },
        {
          name: "image",
          label: "Instructor Photo",
          type: "upload",
          relationTo: "media",
          required: true,
        },
        {
          name: "credentials",
          label: "Credentials/Qualifications",
          type: "textarea",
          required: false,
        },
      ],
    },
    {
      name: "cost",
      label: "Course Price",
      type: "number",
      required: true,
      min: 0,
      admin: {
        description: "Course price in rupees (0 for free courses)",
      },
      index: true,
    },
    {
      name: "isFree",
      label: "Free Course",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description: "Check if this is a free course",
      },
      hooks: {
        beforeValidate: [
          ({ data, value }) => {
            // Auto-set isFree based on cost
            if (data?.cost === 0) return true;
            if (data?.cost > 0) return false;
            return value;
          },
        ],
      },
    },
    {
      name: "level",
      label: "Course Level",
      type: "select",
      defaultValue: "beginner",
      admin: {
        description:
          "To correctly categorize the course in level will helps learners choose the course that best fits their current skill level.",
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
      name: "status",
      label: "Course Status",
      type: "select",
      defaultValue: "pending",
      admin: {
        description: "Status will be approved by admin only.",
      },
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
      type: "checkbox",
      name: "needsApproval",
      label: "Send for Approval",
      admin: {
        description: "Mark this item as needing approval.",
        position: "sidebar",
      },
      defaultValue: false,
    },
    {
      name: "slug",
      label: "Slug",
      type: "text",
      required: false,
      unique: true,
      hooks: {
        beforeValidate: [autoGenerateSlug], // Use the field-level hook here for real-time slug generation
       
      },
      admin: {
        hidden: true,
        readOnly: true,
        position: "sidebar", // Make it read-only so users cannot change it manually
      },
    },
    {
      name: "isFeatured",
      type: "checkbox",
      label: "Is Featured",
      defaultValue: false,
      admin: {
        description:
          "Highlight the course in the list by marking it as featured. (Allowed to admin only)",
      },
      access: {
        read: fieldReadAccess,
        create: admins,
        update: admins,
      },
    },
    {
      name: "attachment",
      label: "Upload Course Thumbnail ",
      type: "relationship",
      required: false,
      relationTo: "media",
      hasMany: true,
      admin: {
        description:
          "Select Image which you want to display as thumbnail for the course.",
      },
    },
    {
      name: "time",
      label: "Course Time Period",
      type: "select",
      defaultValue: "1 week",
      admin: {
        description:
          "Mention time required to complete the course by the leaners.",
      },
      options: [
        {
          label: "1 day",
          value: "1day",
        },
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
        {
          label: "Above 1 month",
          value: "above 1month",
        },
      ],
    },
    {
      name: "type",
      label: "Type",
      type: "select",
      hasMany: true,
      options: Course_Types.map(({ label, value }) => ({ label, value })),
      required: true,
      admin: {
        description:
          "Select course type like web development, programming, data science etc.",
      },
    },
    {
      name: "coursePDF",
      label: "Course Material (PDF)",
      type: "upload",
      relationTo: "media",
      required: false,
      admin: {
        description: "Upload the course PDF that will be sent to enrolled students. Only PDF files are allowed. (Optional - can be added later)",
      },
      filterOptions: {
        mimeType: { contains: 'pdf' }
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
      access: {
        // Do not expose creator publicly via API responses
        read: ({ req: { user } }) => user?.role === "admin",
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
        read: ({ req: { user } }) => user?.role === "admin",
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
        read: ({ req: { user } }) => user?.role === "admin",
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
