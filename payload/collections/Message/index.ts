import { CollectionConfig } from 'payload/types';

export const Messages: CollectionConfig = {
  slug: 'messages',
  admin: {
    group: "Admin",
  },
  fields: [
    {
      name: 'chatRoom',
      type: 'relationship',
      relationTo: 'chatrooms', 
      required: true,
    },
    {
      name: 'sender',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'text',
      type: 'textarea',
      required: true,
    },
  ],
  access: {
    read: async ({ req }) => {
      const user = req.user;

      if (!user) return false;

      // ✅ Find messages only belonging to user's chatRooms
      return {
        chatRoom: {
          in: await getUserChatRoomIDs(req.payload, user.id),
        },
      };
    }
  }
};

// ✅ Helper function to get relevant chatRoom IDs
const getUserChatRoomIDs = async (payload, userId) => {
  const chatRooms = await payload.find({
    collection: 'chatrooms',
    where: {
      or: [
        { owner: { equals: userId } },
        { applicant: { equals: userId } },
      ],
    },
    limit: 100,
  });

  return chatRooms.docs.map((room) => room.id);
};
