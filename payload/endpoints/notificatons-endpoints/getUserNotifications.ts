import { Endpoint } from "payload/config";

export const getUserNotifications: Endpoint = {
    path: "/my-notifications",
    method: "get",
    handler: async (req, res) => {
      if (!req.user) {
        return res.status(401).json({ message: "Unauthorized" });
      }
  
      const userId = req.user.id;
      console.log("userId", userId);
  
      try {
        const notifications = await req.payload.find({
          collection: "notifications",
          where: {
            user: {
              equals: userId,
            },
          },
          sort: "-createdAt",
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
  