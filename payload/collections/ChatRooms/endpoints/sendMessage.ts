// payload/collections/chatrooms/endpoints/sendMessage.ts
import { Endpoint } from 'payload/config';

export const sendMessage: Endpoint = {
  path: '/:chatId/send',
  method: 'post',
  handler: async (req, res) => {
    try {
      const { chatId } = req.params;
      const { text, senderId } = req.body;
      console.log("chatId : ",chatId)
      console.log("text sendMessage: ",text)
      console.log("senderId sendMessage: ",senderId)

      const chatRoom = await req.payload.findByID({
        collection: 'chatrooms',
        id: chatId,
        depth:0,
      });
console.log("chatRoom sendMessage : ",chatRoom)
      if (chatRoom.owner !== senderId && chatRoom.applicant !== senderId) {
        return res.status(403).json({ error: 'Not authorized to send messages in this chat' });
      }

      const message = await req.payload.create({
        collection: 'messages',
        data: {
          chatRoom: chatId,
          sender: senderId,
          text,
        },
      });
      console.log("message sendMessage : ",message)

      res.status(201).json(message);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};