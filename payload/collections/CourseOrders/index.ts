import { CollectionConfig } from "payload/types";
import { admins } from "../../access/admins";
import { adminsOrLoggedIn } from "../../access/adminsOrLoggedIn";

export const CourseOrders: CollectionConfig = {
  slug: "course-orders",
  admin: {
    useAsTitle: "id",
    group: "Academy",
    defaultColumns: ["course", "user", "total", "_isPaid", "status"],
    hidden: ({ user }) => user.role !== "admin",
  },
  access: {
    create: () => true, // Anyone can create an order (including non-authenticated)
    read: ({ req: { user } }) => {
      if (!user) return false;
      if (user.role === "admin") return true;
      // Users can only read their own orders
      return {
        user: {
          equals: user.id,
        },
      };
    },
    update: admins,
    delete: admins,
  },
  fields: [
    {
      name: "course",
      label: "Course",
      type: "relationship",
      relationTo: "courses",
      required: true,
      index: true,
    },
    {
      name: "user",
      label: "User",
      type: "relationship",
      relationTo: "users",
      required: false, // Can be null for non-authenticated users
      index: true,
    },
    {
      name: "customerDetails",
      label: "Customer Details",
      type: "group",
      fields: [
        {
          name: "name",
          label: "Full Name",
          type: "text",
          required: true,
        },
        {
          name: "email",
          label: "Email",
          type: "email",
          required: true,
        },
        {
          name: "phone",
          label: "Phone Number",
          type: "text",
          required: true,
        },
      ],
    },
    {
      name: "total",
      label: "Total Amount",
      type: "number",
      required: true,
      min: 0,
      admin: {
        description: "Total amount in rupees",
      },
    },
    {
      name: "_isPaid",
      label: "Is Paid",
      type: "checkbox",
      defaultValue: false,
      required: true,
      index: true,
    },
    {
      name: "paymentMethod",
      label: "Payment Method",
      type: "select",
      options: [
        { label: "Free", value: "FREE" },
        { label: "Razorpay", value: "RAZORPAY" },
        { label: "PhonePe", value: "PHONEPE" },
        { label: "Stripe", value: "STRIPE" },
      ],
      defaultValue: "FREE",
    },
    {
      name: "paymentDetails",
      label: "Payment Details",
      type: "group",
      admin: {
        condition: (data) => data._isPaid === true,
      },
      fields: [
        {
          name: "transactionId",
          label: "Transaction ID",
          type: "text",
          required: false,
        },
        {
          name: "paymentId",
          label: "Payment ID",
          type: "text",
          required: false,
        },
        {
          name: "orderId",
          label: "Payment Gateway Order ID",
          type: "text",
          required: false,
        },
        {
          name: "paidAt",
          label: "Paid At",
          type: "date",
          required: false,
        },
      ],
    },
    {
      name: "status",
      label: "Order Status",
      type: "select",
      required: true,
      defaultValue: "pending",
      index: true,
      options: [
        { label: "Pending", value: "pending" },
        { label: "Processing", value: "processing" },
        { label: "Completed", value: "completed" },
        { label: "Failed", value: "failed" },
        { label: "Cancelled", value: "cancelled" },
        { label: "Init", value: "init" },
        { label: "Rejected", value: "rejected" },
      ],
    },
    {
      name: "pdfSent",
      label: "PDF Sent",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description: "Whether the course PDF has been sent to the customer",
      },
    },
    {
      name: "pdfSentAt",
      label: "PDF Sent At",
      type: "date",
      required: false,
      admin: {
        condition: (data) => data.pdfSent === true,
      },
    },
  ],
  timestamps: true,
};
