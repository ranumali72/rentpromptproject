
import { CollectionConfig } from "payload/types";
import { notifyUser } from "./hook/sendNotification";
import {getUserNotifications} from "../../endpoints/notificatons-endpoints/getUserNotifications"
// import { getIO } from "@/server/socketServer";
export const Notifications: CollectionConfig = {
  slug: "notifications",
  admin: {
    useAsTitle: "message",
    defaultColumns: ["user", "message", "read", "createdAt"],
  },
  access: {
    read: ({ req }) => {
      if (!req.user) return false;

      // Allow admin users to read all notifications
      if (req.user.role === "admin") {
        return true;
      }

      // Regular users can only read their own
      return {
        user: { equals: req.user.id },
      };
    },
    // read: ({ req }) => ({ user: { equals: req.user.id } }), // user can only read their notifications
    create: () => true,
    // update: ({ req }) => ({ user: { equals: req.user.id } }), // user can only mark their own notifications as read
    // delete: ({ req }) => ({ user: { equals: req.user.id } }),
  },
  hooks: {
    // afterChange: [notifyUser],
    // afterChange: [
    //   async ({ doc, operation }) => {
    //     if (operation === 'create') {
    //       const io = getIO();
    //       io.emit('notification', doc); // emit globally or to a room
    //     }
    //   },
    // ],
  },
  endpoints: [
    getUserNotifications, // 👈 add here
  ],
  fields: [
    {
      name: "user",
      type: "relationship",
      relationTo: "users",
      required: true,
    },
    {
      name: "message",
      type: "text",
      required: true,
    },
    {
      name: "link",
      type: "text",
      required: false,
    },
    {
      name: "read",
      type: "checkbox",
      defaultValue: false,
    },
  ],
  timestamps: true,
};
