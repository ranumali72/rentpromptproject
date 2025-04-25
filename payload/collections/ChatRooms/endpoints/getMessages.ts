// payload/collections/chatrooms/endpoints/getMessages.ts
import { Endpoint } from "payload/config";

export const getMessages: Endpoint = {
  path: "/:chatId/messages",
  method: "get",
  handler: async (req, res) => {
    try {
      const { chatId } = req.params;
      const { user } = req;

      // Verify user has access to this chat
      const chatRoom = await req.payload.findByID({
        collection: "chatrooms",
        id: chatId,
        depth: 0,
      });

      if (
        !user ||
        (chatRoom.owner !== user.id && chatRoom.applicant !== user.id)
      ) {
        return res
          .status(403)
          .json({ error: "Not authorized to view these messages" });
      }

      const messages = await req.payload.find({
        collection: "messages",
        where: { chatRoom: { equals: chatId } },
        sort: "-createdAt",
        depth: 1, // This populates relationships (sender, media)
      });

      res.status(200).json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  },
};
