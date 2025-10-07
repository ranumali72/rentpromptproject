import { CollectionConfig } from "payload/types";
import { admins } from "../../access/admins";
import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";
import { addAuditLogs } from "../globalHooks/auditlog";

export const WorkshopEnrollments: CollectionConfig = {
  slug: "workshopEnrollments",
  admin: {
    useAsTitle: "enrollmentId",
    group: "Academy",
    defaultColumns: ["enrollmentId", "workshop", "user", "status", "paymentStatus"],
    hidden: ({ user }) => user.role !== "admin",
  },
  access: {
    create: adminsOrLoggedIn,
    read: ({ req: { user } }) => {
      if (user?.role === "admin") return true;
      return {
        user: { equals: user?.id },
      };
    },
    update: admins,
    delete: admins,
  },
  hooks: {
    beforeChange: [addAuditLogs],
    afterChange: [
      // Update workshop enrollment count
      async ({ doc, operation, req }: any) => {
        if (operation === 'create' || operation === 'update') {
          try {
            const payload = req.payload;
            if (!payload) {
              console.log('No payload instance available');
              return;
            }

            const workshopId = typeof doc.workshop === 'object' ? doc.workshop.id : doc.workshop;
            if (!workshopId) {
              console.log('No workshop ID found');
              return;
            }

            // Count all confirmed enrollments for this workshop
            const enrollmentCount = await payload.find({
              collection: 'workshopEnrollments',
              where: {
                and: [
                  { workshop: { equals: workshopId } },
                  { status: { equals: 'confirmed' } },
                  { paymentStatus: { equals: 'paid' } }
                ]
              },
            });

            // Calculate total revenue
            let totalRevenue = 0;
            enrollmentCount.docs.forEach((enrollment: any) => {
              totalRevenue += enrollment.paymentDetails?.amount || 0;
            });

            console.log(`📊 Workshop ${workshopId}: ${enrollmentCount.totalDocs} enrollments, ₹${totalRevenue} revenue`);

            // Update the workshop
            await payload.update({
              collection: 'workshops',
              id: workshopId,
              data: {
                totalEnrollments: enrollmentCount.totalDocs,
                totalRevenue: totalRevenue,
              },
            });

            console.log(`✅ Workshop stats updated successfully`);
          } catch (error) {
            console.error('❌ Error updating workshop stats:', error);
          }
        }
      },
    ],
  },
  fields: [
    {
      name: "enrollmentId",
      label: "Enrollment ID",
      type: "text",
      required: true,
      unique: true,
      admin: {
        readOnly: true,
        description: "Auto-generated enrollment ID",
      },
      hooks: {
        beforeChange: [
          ({ value, operation }) => {
            if (operation === 'create' && !value) {
              return `WS-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
            }
            return value;
          },
        ],
      },
    },
    {
      name: "workshop",
      label: "Workshop",
      type: "relationship",
      relationTo: "workshops",
      required: true,
      index: true,
    },
    {
      name: "user",
      label: "Enrolled User",
      type: "relationship",
      relationTo: "users",
      required: false,
      index: true,
      defaultValue: ({ user }) => user?.id,
    },
    {
      name: "applicationDetails",
      label: "Application Information",
      type: "group",
      fields: [
        {
          name: "name",
          label: "Full Name",
          type: "text",
          required: false,
        },
        {
          name: "email",
          label: "Email Address",
          type: "email",
          required: false,
        },
        {
          name: "phone",
          label: "Phone Number",
          type: "text",
          required: false,
        },
        {
          name: "organization",
          label: "Organization/Company",
          type: "text",
          required: false,
        },
        {
          name: "experience",
          label: "Relevant Experience",
          type: "select",
          options: [
            { label: "Beginner (0-1 years)", value: "beginner" },
            { label: "Intermediate (2-3 years)", value: "intermediate" },
            { label: "Advanced (4-5 years)", value: "advanced" },
            { label: "Expert (5+ years)", value: "expert" },
          ],
          required: false,
        },
        {
          name: "motivation",
          label: "Why do you want to attend this workshop?",
          type: "textarea",
          required: false,
          maxLength: 500,
        },
        {
          name: "expectations",
          label: "What do you hope to learn?",
          type: "textarea",
          required: false,
          maxLength: 500,
        },
        {
          name: "dietaryRestrictions",
          label: "Dietary Restrictions/Special Requirements",
          type: "textarea",
          required: false,
          admin: {
            condition: (_, siblingData) => {
              // Only show for offline workshops
              return siblingData?.workshop?.mode === "offline" || siblingData?.workshop?.mode === "hybrid";
            },
          },
        },
      ],
    },
    {
      name: "status",
      label: "Enrollment Status",
      type: "select",
      required: true,
      defaultValue: "pending",
      index: true,
      options: [
        { label: "Pending Payment", value: "pending" },
        { label: "Confirmed", value: "confirmed" },
        { label: "Waitlisted", value: "waitlisted" },
        { label: "Cancelled", value: "cancelled" },
        { label: "Attended", value: "attended" },
        { label: "No Show", value: "no_show" },
        { label: "Refunded", value: "refunded" },
      ],
    },
    {
      name: "paymentStatus",
      label: "Payment Status",
      type: "select",
      required: true,
      defaultValue: "pending",
      index: true,
      options: [
        { label: "Pending", value: "pending" },
        { label: "Paid", value: "paid" },
        { label: "Failed", value: "failed" },
        { label: "Refunded", value: "refunded" },
        { label: "Partial Refund", value: "partial_refund" },
      ],
    },
    {
      name: "paymentDetails",
      label: "Payment Information",
      type: "group",
      fields: [
        {
          name: "amount",
          label: "Amount Paid",
          type: "number",
          required: false,
          min: 0,
        },
        {
          name: "currency",
          label: "Currency",
          type: "text",
          required: false,
          defaultValue: "INR",
        },
        {
          name: "paymentMethod",
          label: "Payment Method",
          type: "select",
          options: [
            { label: "Credit/Debit Card", value: "card" },
            { label: "UPI", value: "upi" },
            { label: "Net Banking", value: "netbanking" },
            { label: "Wallet", value: "wallet" },
            { label: "Bank Transfer", value: "bank_transfer" },
            { label: "Credits", value: "credits" },
          ],
          required: false,
        },
        {
          name: "transactionId",
          label: "Transaction ID",
          type: "text",
          required: false,
        },
        {
          name: "orderId",
          label: "Order ID",
          type: "relationship",
          relationTo: "orders",
          required: false,
        },
        {
          name: "paidAt",
          label: "Payment Date",
          type: "date",
          required: false,
          admin: {
            date: {
              pickerAppearance: "dayAndTime",
            },
          },
        },
      ],
    },
    {
      name: "appliedAt",
      label: "Application Date",
      type: "date",
      required: true,
      defaultValue: () => new Date(),
      admin: {
        readOnly: true,
        date: {
          pickerAppearance: "dayAndTime",
        },
      },
    },
    {
      name: "confirmedAt",
      label: "Confirmation Date",
      type: "date",
      required: false,
      admin: {
        readOnly: true,
        date: {
          pickerAppearance: "dayAndTime",
        },
      },
    },
    {
      name: "attendanceTracking",
      label: "Attendance Tracking",
      type: "group",
      admin: {
        condition: (data) => data.status === "confirmed" || data.status === "attended",
      },
      fields: [
        {
          name: "checkInTime",
          label: "Check-in Time",
          type: "date",
          required: false,
          admin: {
            date: {
              pickerAppearance: "dayAndTime",
            },
          },
        },
        {
          name: "checkOutTime",
          label: "Check-out Time",
          type: "date",
          required: false,
          admin: {
            date: {
              pickerAppearance: "dayAndTime",
            },
          },
        },
        {
          name: "attendancePercentage",
          label: "Attendance Percentage",
          type: "number",
          required: false,
          min: 0,
          max: 100,
        },
        {
          name: "feedbackSubmitted",
          label: "Feedback Submitted",
          type: "checkbox",
          defaultValue: false,
        },
      ],
    },
    {
      name: "feedback",
      label: "Workshop Feedback",
      type: "group",
      admin: {
        condition: (data) => data.status === "attended",
      },
      fields: [
        {
          name: "rating",
          label: "Overall Rating",
          type: "number",
          required: false,
          min: 1,
          max: 5,
        },
        {
          name: "contentRating",
          label: "Content Quality Rating",
          type: "number",
          required: false,
          min: 1,
          max: 5,
        },
        {
          name: "instructorRating",
          label: "Instructor Rating",
          type: "number",
          required: false,
          min: 1,
          max: 5,
        },
        {
          name: "comments",
          label: "Comments/Suggestions",
          type: "textarea",
          required: false,
        },
        {
          name: "wouldRecommend",
          label: "Would Recommend",
          type: "checkbox",
          defaultValue: false,
        },
        {
          name: "submittedAt",
          label: "Feedback Submitted At",
          type: "date",
          required: false,
          admin: {
            readOnly: true,
            date: {
              pickerAppearance: "dayAndTime",
            },
          },
        },
      ],
    },
    {
      name: "certificateDetails",
      label: "Certificate Information",
      type: "group",
      admin: {
        condition: (data) => data.status === "attended",
      },
      fields: [
        {
          name: "certificateIssued",
          label: "Certificate Issued",
          type: "checkbox",
          defaultValue: false,
        },
        {
          name: "certificateNumber",
          label: "Certificate Number",
          type: "text",
          required: false,
        },
        {
          name: "issuedAt",
          label: "Certificate Issued Date",
          type: "date",
          required: false,
        },
        {
          name: "certificateFile",
          label: "Certificate File",
          type: "upload",
          relationTo: "media",
          required: false,
        },
      ],
    },
    {
      name: "communicationLog",
      label: "Communication History",
      type: "array",
      required: false,
      admin: {
        readOnly: true,
      },
      fields: [
        {
          name: "timestamp",
          label: "Timestamp",
          type: "date",
          required: true,
          defaultValue: () => new Date(),
          admin: {
            date: {
              pickerAppearance: "dayAndTime",
            },
          },
        },
        {
          name: "type",
          label: "Communication Type",
          type: "select",
          options: [
            { label: "Email Sent", value: "email_sent" },
            { label: "SMS Sent", value: "sms_sent" },
            { label: "Phone Call", value: "phone_call" },
            { label: "Manual Note", value: "manual_note" },
          ],
          required: true,
        },
        {
          name: "subject",
          label: "Subject/Title",
          type: "text",
          required: false,
        },
        {
          name: "content",
          label: "Message Content",
          type: "textarea",
          required: false,
        },
        {
          name: "sentBy",
          label: "Sent By",
          type: "text",
          required: false,
        },
      ],
    },
    {
      name: "notes",
      label: "Internal Notes",
      type: "textarea",
      required: false,
      admin: {
        description: "Internal notes for admin use only",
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
