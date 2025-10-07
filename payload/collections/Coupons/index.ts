import { CollectionConfig } from "payload/types";
import { admins } from "../../access/admins";
import { addAuditLogs } from "../globalHooks/auditlog";

export const Coupons: CollectionConfig = {
  slug: "coupons",
  admin: {
    useAsTitle: "code",
    group: "Academy",
    defaultColumns: ["code", "workshop", "discountType", "discountValue", "isActive", "usageCount"],
    hidden: ({ user }) => user.role !== "admin",
  },
  access: {
    create: admins, // Only admins can create coupons
    read: ({ req }) => {
      // Admins can read all coupons
      if (req.user?.role === 'admin') return true;
      
      // API endpoints can read only active coupons for validation
      // This allows the validate-coupon endpoint to work but limits exposure
      return {
        isActive: { equals: true }
      };
    },
    update: admins, // Only admins can update coupons
    delete: admins, // Only admins can delete coupons
  },
  hooks: {
    beforeChange: [addAuditLogs],
  },
  fields: [
    {
      name: "code",
      type: "text",
      required: true,
      unique: true,
      admin: {
        description: "Coupon code (e.g., AI10, EARLY20)",
      },
      validate: (value) => {
        if (!value || value.length < 2) {
          return "Coupon code must be at least 2 characters long";
        }
        if (!/^[A-Z0-9]+$/.test(value)) {
          return "Coupon code can only contain uppercase letters and numbers";
        }
        return true;
      },
    },
    {
      name: "workshop",
      type: "relationship",
      relationTo: "workshops",
      required: true,
      admin: {
        description: "Workshop this coupon applies to",
      },
    },
    {
      name: "discountType",
      type: "select",
      required: true,
      options: [
        {
          label: "Percentage",
          value: "percentage",
        },
        {
          label: "Fixed Amount",
          value: "fixed",
        },
      ],
      defaultValue: "percentage",
      admin: {
        description: "Type of discount (percentage or fixed amount)",
      },
    },
    {
      name: "discountValue",
      type: "number",
      required: true,
      min: 0,
      admin: {
        description: "Discount value (e.g., 10 for 10% or ₹10)",
      },
      validate: (value, { data }) => {
        if (value <= 0) {
          return "Discount value must be greater than 0";
        }
        if (data.discountType === "percentage" && value > 100) {
          return "Percentage discount cannot exceed 100%";
        }
        return true;
      },
    },
    {
      name: "maxDiscount",
      type: "number",
      min: 0,
      admin: {
        description: "Maximum discount amount (for percentage coupons)",
        condition: (data) => data.discountType === "percentage",
      },
    },
    {
      name: "minimumAmount",
      type: "number",
      min: 0,
      admin: {
        description: "Minimum order amount required to use this coupon",
      },
    },
    {
      name: "isActive",
      type: "checkbox",
      defaultValue: true,
      admin: {
        description: "Whether the coupon is currently active",
      },
    },
    {
      name: "validFrom",
      type: "date",
      admin: {
        description: "Coupon valid from date (optional)",
      },
    },
    {
      name: "validUntil",
      type: "date",
      admin: {
        description: "Coupon valid until date (optional)",
      },
    },
    {
      name: "usageLimit",
      type: "number",
      min: 1,
      admin: {
        description: "Maximum number of times this coupon can be used (optional)",
      },
    },
    {
      name: "usageCount",
      type: "number",
      defaultValue: 0,
      admin: {
        readOnly: true,
        description: "Number of times this coupon has been used",
      },
    },
    {
      name: "userLimit",
      type: "number",
      min: 1,
      admin: {
        description: "Maximum uses per user (optional)",
      },
    },
    {
      name: "description",
      type: "textarea",
      admin: {
        description: "Internal description of the coupon",
      },
    },
    // Audit fields (using text instead of relationships to avoid corruption)
    {
      name: "createdBy",
      type: "text",
      admin: {
        readOnly: true,
        position: "sidebar",
      },
    },
    {
      name: "updatedBy",
      type: "text",
      admin: {
        readOnly: true,
        position: "sidebar",
      },
    },
  ],
  timestamps: true,
};
