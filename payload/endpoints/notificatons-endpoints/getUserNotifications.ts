import { Endpoint } from "payload/config";
import { use } from "react";

export const getUserNotifications: Endpoint = {
  path: "/my-notifications",
  method: "get",
  handler: async (req, res) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const limit = Number(req.query.limit) || 10;
    const page = Number(req.query.page) || 1;
    const onlyUnread = req.query.unread === "true";
    const userId = req.user.id;
    const filter = req.query.filter;
    // const where: any = {
    //   user: { equals: userId },
    // };

    const where: any = {
      or: [
        { user: { equals: userId } },
        { user: { exists: false } }, // global notifications (no user)
      ],
    };

    if (filter === "unread") {
      where.read = { equals: false };
    } else if (filter === "read") {
      where.read = { equals: true };
    }
    if (onlyUnread) {
      where.read = { equals: false };
    }

    try {
      const notifications = await req.payload.find({
        collection: "notifications",
        where,
        sort: "-createdAt",
        limit,
        page,
        depth: 2, // Adjust depth as needed
        // pagination: true, // This is the default, but can be explicitly set
      });
      const unreadCount = await req.payload.count({
        collection: "notifications",
        where: {
          and: [
            { read: { equals: false } },
            {
              or: [{ user: { equals: userId } }, { user: { exists: false } }],
            },
          ],
        },
      });

      const readCount = await req.payload.count({
        collection: "notifications",
        // where: {
        //   user: { equals: userId },
        //   read: { equals: true },
        // },
        where: {
          and: [
            { read: { equals: true } },
            {
              or: [{ user: { equals: userId } }, { user: { exists: false } }],
            },
          ],
        },
      });

      const filteredDocs = notifications.docs.map((notif: any) => ({
        ...notif,
        user: notif.user?.id || notif.user, // Only return user ID
        sender: {
          profileImage: notif.sender?.profileImage?.url || "",
          userName: notif.sender?.user_name || "",
        },
      }));

      // 👉 prevent browser caching
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({
        docs: filteredDocs,
        totalDocs: notifications.totalDocs,
        totalPages: notifications.totalPages,
        page: notifications.page,
        hasNextPage: notifications.hasNextPage,
        hasPrevPage: notifications.hasPrevPage,
        unreadCount, // ✅ Use this on your frontend bell icon
        readCount,
      });
    } catch (error) {
      console.error("Error fetching user notifications:", error);
      return res.status(500).json({ message: "Something went wrong" });
    }
  },
};
