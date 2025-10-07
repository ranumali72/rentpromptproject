import { CollectionConfig } from "payload/types";
import { admins } from "../../access/admins";
import fieldReadAccess from "../../access/fieldReadAccess";
// import { addAuditLogs } from "../globalHooks/auditlog"; // Uncomment if needed

export const WorkshopOrders: CollectionConfig = {
  slug: "workshop-orders",
  admin: {
    useAsTitle: "status",
    group: "Academy",
    description: "Orders for workshop enrollments.",
    defaultColumns: [
      "status",
      "total",
      "paymentMethod",
      "workshop",
    ],
    hidden: ({ user }) => user.role !== "admin",
  },
  access: {
    read: ({ req }) => {
      // Admins can read all orders
      if (req.user?.role === 'admin') return true;
      
      // API endpoints can read only paid orders for coupon validation
      // This is needed for checking user usage limits but limits exposure
      return {
        _isPaid: { equals: true }
      };
    },
    update: admins,
    create: admins,
    delete: admins,
  },
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        // Update coupon usage count when order is paid (for ALL users - authenticated and non-authenticated)
        if (operation === 'update' && 
            doc._isPaid && 
            (!previousDoc || !previousDoc._isPaid) && 
            (doc.couponId || doc.couponCode)) {
          try {
            const payload = req.payload;
            
            // Find coupon by ID or by code if ID is missing (for non-authenticated users)
            let coupon = null;
            if (doc.couponId) {
              coupon = await payload.findByID({
                collection: "coupons",
                id: doc.couponId,
                depth: 0,
              });
            } else if (doc.couponCode) {
              const coupons = await payload.find({
                collection: "coupons",
                where: { code: { equals: doc.couponCode.toUpperCase() } },
                depth: 0,
                limit: 1,
              });
              coupon = coupons.docs && coupons.docs.length > 0 ? coupons.docs[0] : null;
            }
            
            if (coupon) {
              await payload.update({
                collection: "coupons",
                id: coupon.id,
                data: {
                  usageCount: (coupon.usageCount || 0) + 1
                },
                depth: 0,
              });
              
              console.log(`✅ Updated coupon usage count for coupon: ${doc.couponCode} (User: ${doc.user ? 'authenticated' : 'non-authenticated'})`);
            }
          } catch (error) {
            console.error('❌ Failed to update coupon usage count:', error);
          }
        }
      }
    ],
  },
  fields: [
    {
      name: "total",
      label: "Total Amount Paid",
      type: "number",
      required: true,
      min: 0,
    },
    {
      name: "originalAmount",
      label: "Original Amount (before discount)",
      type: "number",
      min: 0,
      admin: {
        description: "Original workshop price before any discounts",
      },
    },
    {
      name: "discountAmount",
      label: "Discount Amount",
      type: "number",
      min: 0,
      admin: {
        description: "Amount discounted from original price",
      },
    },
    {
      name: "couponCode",
      label: "Coupon Code Used",
      type: "text",
      admin: {
        description: "Coupon code applied to this order",
      },
    },
    {
      name: "couponId",
      label: "Coupon ID",
      type: "relationship",
      relationTo: "coupons",
      admin: {
        description: "Reference to the coupon used",
      },
    },
    {
      name: "paymentMethod",
      label: "Payment Method used",
      type: "select",
      admin: {
        position: "sidebar",
      },
      defaultValue: "RAZORPAY",
      options: [
        {
          label: "RAZORPAY",
          value: "RAZORPAY",
        },
        {
          label: "PHONEPE",
          value: "PHONEPE",
        },
      ],
    },
    {
      name: "paymentId",
      type: "relationship",
      relationTo: "paymentdetails",
      maxDepth: 1,
    },
    {
      name: "razorPayOrderId",
      label: "Razor Payment Intent ID",
      type: "text",
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "status",
      label: "Payment Status",
      type: "select",
      admin: {
        position: "sidebar",
      },
      defaultValue: "init",
      options: [
        {
          label: "Initiated",
          value: "init",
        },
        {
          label: "Pending Payment",
          value: "pending",
        },
        {
          label: "Completed",
          value: "completed",
        },
        {
          label: "Rejected",
          value: "rejected",
        },
      ],
    },
    {
      name: "_isPaid",
      type: "checkbox",
      label: "Is Paid",
      defaultValue: false,
      access: {
        read: fieldReadAccess,
      },
      required: true,
    },
    {
      name: "user",
      type: "relationship",
      relationTo: "users",
      required: false, // Allow null for unauthenticated users
    },
    {
      name: "workshop",
      type: "relationship",
      relationTo: "workshops",
      required: true,
    },
    {
      name: "enrollment",
      type: "relationship",
      relationTo: "workshopEnrollments",
      required: false, // Allow null initially, will be set after payment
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
