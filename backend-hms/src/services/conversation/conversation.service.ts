import ChatMessage from "models/ChatMessage";
import Conversation from "models/Conversation";
import User from "models/Users";

const findConversationService = async (
  senderId: string,
  receiverId: string
) => {
  return await Conversation.findOne({
    members: { $all: [senderId, receiverId], $size: 2 },
  });
};

const createConversationService = async (
  senderId: string,
  receiverId: string
) => {
  let conversation = await findConversationService(senderId, receiverId);

  if (!conversation) {
    conversation = await Conversation.create({
      members: [senderId, receiverId],
    });
  }

  return conversation;
};

// Lấy danh sách chat của user
const getChatListService = async (userId: string) => {
  const conversations = await Conversation.find({ members: userId })
    .populate("members", "fullName avatar roleId")
    .populate({
      path: "lastMessage",
      populate: { path: "sender_id", select: "fullName avatar" },
    })
    .lean();

  return conversations.map((conv) => {
    const targetUser = conv.members.find(
      (m: any) => m._id.toString() !== userId.toString()
    );

    const lastMessage =
      conv.lastMessage &&
      typeof conv.lastMessage === "object" &&
      "content" in conv.lastMessage
        ? {
            text: (conv.lastMessage as any).content,
            fileUrl: (conv.lastMessage as any).file_url,
            type: (conv.lastMessage as any).message_type,
            time: (conv.lastMessage as any).timestamp,
            sender: (conv.lastMessage as any).sender_id,
          }
        : null;

    return {
      conversationId: conv._id,
      targetUser,
      lastMessage,
    };
  });
};

export { createConversationService, getChatListService };
