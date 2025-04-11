// payload/collections/chatrooms/endpoints/getMessages.ts
import { Endpoint } from 'payload/config';

export const getMessages: Endpoint = {
  path: '/:chatId/messages',
  method: 'get',
  handler: async (req, res) => {
    try {
      const { chatId } = req.params;
      console.log("chatId getmesaage",chatId)
      const messages = await req.payload.find({
        collection: 'messages',
        where: {
          chatRoom: { equals: chatId },
        },
        sort: '-createdAt',
        depth: 1,
      });
      console.log("chatId getmesaage",chatId)

      res.status(200).json(messages);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};