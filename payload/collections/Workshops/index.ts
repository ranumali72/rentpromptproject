import { CollectionConfig } from "payload/types";
import { admins } from "../../access/admins";
import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";
import { addAuditLogs } from "../globalHooks/auditlog";
import { purgeCloudflareCache } from "../../../utils/purgeCloudflare";
import autoGenerateSlug from "./hooks/generateSlug";
// import { validateWorkshopDates } from "./hooks/validateDates";
import { sendNewWorkshopAnnouncement } from "../../utilities/emailHandlers/workshopEmailHandlers";

export const Workshops: CollectionConfig = {
  slug: "workshops",
  admin: {
    useAsTitle: "title",
    group: "Academy",
    defaultColumns: ["title", "mode", "startDate", "price", "status"],
    hidden: ({ user }) => user.role !== "admin",
  },
  access: {
    create: admins, // Only admins can create workshops
    read: ({ req }) => {
      const { user } = req;
      const url = req.headers.referer || "";
      const isDashboard = url.includes("/admin/collections/workshops");
      
      // For non-authenticated users
      if (!user) {
        // Block dashboard access for non-authenticated users
        if (isDashboard) {
          return false;
        }
        // Allow public access to published workshops
        return {
          status: { equals: 'published' }
        };
      }
      
      // For dashboard access
      if (isDashboard) {
        // Admins can see all workshops in dashboard
        if (user.role === 'admin') return true;
        
        // Non-admin users can only see published workshops in dashboard
        return {
          status: { equals: 'published' }
        };
      }
      
      // For API/frontend access
      // Admins can read all workshops
      if (user.role === 'admin') return true;
      
      // Everyone else can only read published workshops
      return {
        status: { equals: 'published' }
      };
    },
    update: admins,
    delete: admins,
  },
  hooks: {
    beforeChange: [addAuditLogs],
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
          if (Array.isArray(doc?.images)) {
            doc.images = doc.images.map((item: any) => {
              if (item && typeof item === 'object' && 'image' in item) {
                return { ...item, image: sanitizeMedia(item.image) };
              }
              return item;
            });
          }
          if (doc?.brochure) {
            doc.brochure = sanitizeMedia(doc.brochure);
          }
          // Extra safety: remove creator if present for public
          if (!req?.user || req.user.role !== 'admin') {
            if ('user' in doc) delete doc.user;
          }
        } catch {}
        return doc;
      },
    ],
    afterChange: [
      async ({ doc }: any) => {
        await purgeCloudflareCache([
          '/api2/workshops',
          `/api/workshops/workshop-detail/${doc.id}`,
          `/academy`,
          `/academy/${doc.slug}`
        ]);
      },
      // When a workshop transitions to 'published', email all users using the announcement template
      async ({ req, doc, previousDoc }: any) => {
        try {
          const wasPublished = previousDoc?.status === 'published';
          const isPublished = doc?.status === 'published';
          if (!wasPublished && isPublished) {
            await sendNewWorkshopAnnouncement(req, doc);
          }
        } catch (err) {
          console.error('Failed to send workshop announcement email:', err);
        }
      },
    ],
    // beforeValidate: [validateWorkshopDates],
    afterDelete: [
      async ({ doc }: any) => {
        await purgeCloudflareCache([
          '/api2/workshops',
          `/api/workshops/workshop-detail/${doc.id}`,
          `/academy`,
          `/academy/${doc.slug}`
        ]);
      },
    ]
  },
  endpoints: [
    // Workshop endpoints are defined separately in payload.config.ts
  ],
  fields: [
    {
      name: "title",
      label: "Workshop Title",
      type: "text",
      required: true,
      admin: {
        description: "Enter a compelling title for the workshop",
      },
      index: true,
    },
    {
      name: "slug",
      label: "URL Slug",
      type: "text",
      unique: true,
      index: true,
      hooks: {
        beforeValidate: [autoGenerateSlug],
      },
      admin: {
        hidden: true,
        readOnly: true,
        position: "sidebar",
      },
    },
    {
      name: "description",
      label: "Workshop Description",
      type: "richText",
      required: true,
      admin: {
        description: "Detailed description of what the workshop covers, learning outcomes, and target audience",
      },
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
      name: "instructor",
      label: "Instructor Information",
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
          label: "Instructor Bio",
          type: "textarea",
          required: false,
        },
        {
          name: "image",
          label: "Instructor Photo",
          type: "upload",
          relationTo: "media",
          required: false,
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
      name: "mode",
      label: "Workshop Mode",
      type: "select",
      required: true,
      index: true,
      options: [
        { label: "Online", value: "online" },
        { label: "Offline", value: "offline" },
        { label: "Hybrid", value: "hybrid" },
      ],
      admin: {
        description: "Select the delivery mode for the workshop",
      },
    },
    {
      name: "location",
      label: "Location Details",
      type: "group",
      admin: {
        condition: (data) => data.mode === "offline" || data.mode === "hybrid",
      },
      fields: [
        {
          name: "venue",
          label: "Venue Name",
          type: "text",
          required: false,
        },
        {
          name: "address",
          label: "Complete Address",
          type: "textarea",
          required: false,
        },
        {
          name: "city",
          label: "City",
          type: "text",
          required: false,
        },
        {
          name: "state",
          label: "State",
          type: "text",
          required: false,
        },
        {
          name: "country",
          label: "Country",
          type: "text",
          required: false,
          defaultValue: "India",
        },
        {
          name: "pincode",
          label: "PIN Code",
          type: "text",
          required: false,
        },
        {
          name: "landmarks",
          label: "Nearby Landmarks",
          type: "text",
          required: false,
        },
      ],
    },
    {
      name: "onlineDetails",
      label: "Online Access Details",
      type: "group",
      admin: {
        condition: (data) => data.mode === "online" || data.mode === "hybrid",
      },
      fields: [
        {
          name: "platform",
          label: "Platform (Zoom, Meet, etc.)",
          type: "text",
          required: false,
        },
        {
          name: "meetingLink",
          label: "Meeting Link",
          type: "text",
          required: false,
          admin: {
            description: "This will be shared with enrolled participants only",
          },
        },
        {
          name: "meetingId",
          label: "Meeting ID",
          type: "text",
          required: false,
        },
        {
          name: "passcode",
          label: "Meeting Passcode",
          type: "text",
          required: false,
        },
      ],
    },
    {
      name: "schedule",
      label: "Workshop Schedule",
      type: "group",
      fields: [
        {
          name: "startDate",
          label: "Start Date & Time",
          type: "date",
          required: true,
          admin: {
            date: {
              pickerAppearance: "dayAndTime",
              displayFormat: "MMM dd yyyy HH:mm",
            },
          },
          index: true,
        },
        {
          name: "endDate",
          label: "End Date & Time",
          type: "date",
          required: true,
          admin: {
            date: {
              pickerAppearance: "dayAndTime",
              displayFormat: "MMM dd yyyy HH:mm",
            },
          },
        },
        {
          name: "duration",
          label: "Duration (in hours)",
          type: "number",
          required: true,
          min: 0.5,
          max: 720, // Max 30 days
          admin: {
            step: 0.5,
            description: "Workshop duration in hours (e.g., 2.5 for 2 hours 30 minutes)",
          },
        },
        {
          name: "timezone",
          label: "Timezone",
          type: "text",
          required: true,
          defaultValue: "Asia/Kolkata",
          admin: {
            description: "Timezone for the workshop (e.g., Asia/Kolkata, UTC)",
          },
        },
      ],
    },
    {
      name: "pricing",
      label: "Pricing Information",
      type: "group",
      fields: [
        {
          name: "price",
          label: "Workshop Price",
          type: "number",
          required: true,
          min: 0,
          admin: {
            description: "Price in credits (1 rupee = 1 credit)",
          },
          index: true,
        },
        {
          name: "currency",
          label: "Currency",
          type: "text",
          required: true,
          defaultValue: "INR",
        },
        {
          name: "earlyBirdPrice",
          label: "Early Bird Price",
          type: "number",
          required: false,
          min: 0,
          admin: {
            description: "Optional discounted price for early registrations",
          },
        },
        {
          name: "earlyBirdDeadline",
          label: "Early Bird Deadline",
          type: "date",
          required: false,
          admin: {
            condition: (data) => data.pricing?.earlyBirdPrice,
            description: "Last date for early bird pricing",
          },
        },
      ],
    },
    {
      name: "capacity",
      label: "Workshop Capacity",
      type: "group",
      fields: [
        {
          name: "maxParticipants",
          label: "Maximum Participants",
          type: "number",
          required: true,
          min: 1,
          admin: {
            description: "Maximum number of participants allowed",
          },
        },
        {
          name: "minParticipants",
          label: "Minimum Participants",
          type: "number",
          required: false,
          min: 1,
          admin: {
            description: "Minimum participants required to conduct workshop",
          },
        },
        {
          name: "waitlistEnabled",
          label: "Enable Waitlist",
          type: "checkbox",
          defaultValue: true,
          admin: {
            description: "Allow users to join waitlist when workshop is full",
          },
        },
      ],
    },
    {
      name: "status",
      label: "Workshop Status",
      type: "select",
      required: true,
      defaultValue: "draft",
      index: true,
      options: [
        { label: "Draft", value: "draft" },
        { label: "Published", value: "published" },
        { label: "Registration Closed", value: "registration_closed" },
        { label: "In Progress", value: "in_progress" },
        { label: "Completed", value: "completed" },
        { label: "Cancelled", value: "cancelled" },
      ],
      admin: {
        description: "Current status of the workshop",
      },
    },
    {
      name: "category",
      label: "Workshop Category",
      type: "relationship",
      relationTo: "category",
      hasMany: false,
      required: false,
      admin: {
        description: "Categorize the workshop for better organization",
      },
    },
    {
      name: "tags",
      label: "Workshop Tags",
      type: "relationship",
      relationTo: "tags",
      hasMany: true,
      required: false,
      admin: {
        description: "Add relevant tags for discoverability",
      },
    },
    {
      name: "prerequisites",
      label: "Prerequisites",
      type: "textarea",
      required: true,
      admin: {
        description: "Any skills, tools, or knowledge required before joining",
      },
    },
    {
      name: "whatToExpect",
      label: "What Participants Will Learn",
      type: "array",
      required: true,
      fields: [
        {
          name: "point",
          label: "Learning Point",
          type: "text",
          required: true,
        },
      ],
      admin: {
        description: "List key learning outcomes or takeaways",
      },
    },
    {
      name: "images",
      label: "Workshop Images",
      type: "array",
      minRows: 1,
      maxRows: 5,
      required: true,
      fields: [
        {
          name: "image",
          type: "upload",
          relationTo: "media",
          required: true,
        },
        {
          name: "alt",
          label: "Alt Text",
          type: "text",
          required: false,
        },
      ],
      admin: {
        description: "Upload promotional images for the workshop",
      },
    },
    {
      name: "brochure",
      label: "Workshop Brochure (PDF)",
      type: "upload",
      relationTo: "media",
      required: true,
      admin: {
        description: "Upload a PDF brochure that users can download. Only PDF files are allowed.",
      },
      filterOptions: {
        mimeType: { contains: 'pdf' }
      },
    },
    {
      name: "isFeatured",
      label: "Featured Workshop",
      type: "checkbox",
      defaultValue: false,
      index: true,
      admin: {
        description: "Mark as featured to highlight on academy page",
      },
      access: {
        update: admins,
      },
    },
    {
      name: "registrationDeadline",
      label: "Registration Deadline",
      type: "date",
      required: false,
      admin: {
        description: "Last date for registration (if different from start date)",
      },
    },
    {
      name: "certificateProvided",
      label: "Certificate Provided",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description: "Will participants receive a certificate?",
      },
    },
    {
      name: "recordingAvailable",
      label: "Recording Available",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description: "Will session recording be available to participants?",
      },
    },
    // Internal tracking fields
    {
      name: "totalEnrollments",
      label: "Total Enrollments",
      type: "number",
      defaultValue: 0,
      admin: {
        readOnly: true,
        position: "sidebar",
        description: "Auto-updated count of enrollments",
      },
    },
    {
      name: "totalRevenue",
      label: "Total Revenue",
      type: "number",
      defaultValue: 0,
      admin: {
        readOnly: true,
        position: "sidebar",
        description: "Auto-updated revenue from this workshop",
      },
    },
    // Audit fields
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
