import { CollectionConfig } from "payload/types";

export const Media: CollectionConfig = {
  slug: "media",
  access: {
    read: async ({ req }) => {
      const { user } = req;

      // Allow admins to see all media files
      if (user && user.role === "admin") {
        return true;
      }

      // Allow users to see only their own media files
      if (user) {
        return {
          user: {
            equals: user.id,
          },
        };
      }

      // If no user is logged in, deny access
      return false;
    },
  },
  admin: {
    hidden: ({ user }) => user.role !== "admin",
    group: "Admin",
  },
  upload: {
    disableLocalStorage: true,
    staticURL: process.env.PAYLOAD_PUBLIC_CLOUDFLARE_PUBLIC_R2 || "https://pub-8e6c4510cd754e5f87d370aeac8e4579.r2.dev",
    staticDir: "media",
    imageSizes: [
      {
        name: "thumbnail",
        width: 400,
        height: 300,
        position: "centre",
      },
      {
        name: "card",
        width: 768,
        height: 1024,
        position: "centre",
      },
      {
        name: "tablet",
        width: 1024,
        height: undefined,
        position: "centre",
      },
    ],
    mimeTypes: ["image/*"],
  },
  fields: [
    {
      name: "user",
      type: "relationship",
      relationTo: "users",
      required: true,
      hasMany: false,
      admin: {
        condition: () => false,
      },
      defaultValue: ({ user }) => {
        if (user) return user.id;
        return "";
      },
    },
  ],
};
