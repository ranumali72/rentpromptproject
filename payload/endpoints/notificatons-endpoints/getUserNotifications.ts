import { Endpoint } from "payload/config";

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
    // console.log("userId", userId);
    // const { limit = 10, page = 1, unreadOnly = false } = req.query;

    const where: any = {
      user: { equals: userId },
    };

    if (onlyUnread) {
      where.read = { equals: false };
    }

    try {
      const notifications = await req.payload.find({
        collection: "notifications",
        where: {
          user: {
            equals: userId,
          },
        },
        sort: "-createdAt",
        // limit,
        // page,
      });

      // 👉 prevent browser caching
      res.setHeader("Cache-Control", "no-store");

      return res.status(200).json(notifications);
    } catch (error) {
      console.error("Error fetching user notifications:", error);
      return res.status(500).json({ message: "Something went wrong" });
    }
  },
};
