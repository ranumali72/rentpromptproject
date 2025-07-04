import { CollectionConfig } from "payload/types";
import payload from "payload";
import { User } from "@/server/payload-types";
import { getUserAssets } from "../../endpoints/get-all-assets";

getUserAssets
export const Myassets: CollectionConfig = {
  slug: "myassets",
  admin: {
    group: "User",

    hidden: ({ user }) => user.role !== "admin",
  },
  endpoints: [
    {
      path: '/get-all-assets', // This is your new endpoint path for user-specific assets
      method: 'get',
      handler: getUserAssets,
    },
  ],

  access: {
    read: ({ req }) => {
      if (!req.user) return false;
      return {
        user: {
          equals: req.user.id,
        },
      };
    },
    create: ({ req }) => !!req.user,
    delete: ({ req }) => {

      return !!req.user;
    },
  },


  fields: [
    {
      name: "media",
      type: "upload",
      relationTo: "media",
      required: false,
    },
    {
      name: "mediaType",
      label: "Media Type",
      type: "select",
      options: [
        { label: "Image", value: "image" },
        { label: "Video", value: "video" },
        { label: "Audio", value: "audio" },
      ],
      required: true,
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "user",
      type: "relationship",
      relationTo: "users",
      required: true,

    },
    {
      name: 'source',
      label: 'Source',
      type: 'text',
      required: true,
      admin: {
        position: 'sidebar',
      },
    },

    {
      name: 'sourceName',
      label: 'Source Name',
      type: 'text',
      required: true,
      admin: {
        position: 'sidebar',
      },
    }

  ],

  hooks: {
    beforeChange: [
      async ({ req, data, operation }) => {
        // Link the image to uploader
        if (req.user) {
          data.user = req.user.id;
        }

        // Apply size limit only for 'create' operation
        if (operation === 'create') {
          const MAX_SIZE_MB = 30; // 30 MB limit
          const ALLOWED_SOURCES = ['model', 'ai-apps']; // Sources to apply the limit to

          // Check if the current source is one of the allowed sources
          if (ALLOWED_SOURCES.includes(data.source)) {
            const userId = req.user?.id; // Get the current user's ID

            if (userId) {

              const userAssets = await payload.find({
                collection: 'myassets',
                where: {
                  user: {
                    equals: userId,
                  },
                  source: {
                    in: ALLOWED_SOURCES,
                  },
                },
                depth: 1, // Ensure media relationship is populated to get file size
                limit: 0, // No limit on results, get all of them
              });

              let currentTotalSizeMB = 0;

              // Calculate the total size of existing assets from 'model' or 'ai-apps'
              userAssets.docs.forEach((asset: any) => {
                if (asset.media && asset.media.filesize) {
                  currentTotalSizeMB += asset.media.filesize / (1024 * 1024); // Convert bytes to MB
                }
              });

              // Get the size of the new media being added
              let newMediaSizeMB = 0;
              if (data.media) {
                // Fetch the media document to get its filesize
                const newMediaDoc = await payload.findByID({
                  collection: 'media',
                  id: data.media,
                });
                if (newMediaDoc && (newMediaDoc as any).filesize) {
                  newMediaSizeMB = (newMediaDoc as any).filesize / (1024 * 1024);
                }
              }

              const newTotalSizeMB = currentTotalSizeMB + newMediaSizeMB;


              // Replace the current MAX_SIZE_MB check with:
              const userDoc = await payload.findByID({
                collection: 'users',
                id: userId
              });
              // console.log("User Document:", userDoc);
              const userStorageLimitMB = typeof userDoc.assetStorageLimitMB === 'number' ? userDoc.assetStorageLimitMB : 30;


              if (newTotalSizeMB > userStorageLimitMB) {
                throw new Error("You reached maximum limit.");
              }
            }
          }
        }
        return data;
      },
    ],
    beforeDelete: [
      async ({ id }) => {
        try {
          const asset = await payload.findByID({
            collection: 'myassets',
            id,
          });

          if (asset?.media) {
            try {
              await payload.delete({
                collection: 'media',
                id: typeof asset.media === 'string' ? asset.media : (asset.media as { id: string }).id,
              });
            } catch (mediaError) {
              console.error('Failed to delete associated media:', mediaError);
              // Continue with asset deletion even if media deletion fails
            }
          }
        } catch (error) {
          console.error('Error in beforeDelete hook:', error);
          throw error; // Re-throw to prevent asset deletion if hook fails
        }
      }
    ]

  },
};