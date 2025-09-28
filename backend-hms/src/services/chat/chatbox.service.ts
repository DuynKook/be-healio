import ChatMessage from "models/ChatMessage";
import Conversation from "models/Conversation";
import User from "models/Users";

// Tạo hoặc gửi tin nhắn
const createMessageService = async ({
  conversationId,
  senderId,
  content,
  file_url,
  message_type = "text",
}: {
  conversationId: string;
  senderId: string;
  content?: string;
  file_url?: string;
  message_type?: "text" | "image" | "file";
}) => {
  const message = await ChatMessage.create({
    conversation_id: conversationId,
    sender_id: senderId,
    content,
    file_url,
    message_type,
  });

  await Conversation.findByIdAndUpdate(conversationId, {
    lastMessage: message._id,
  });

  return message;
};

// Lấy tin nhắn theo conversation
const getMessagesByConversationService = async (conversationId: string) => {
  return ChatMessage.find({ conversation_id: conversationId })
    .populate("sender_id", "fullName avatar")
    .sort({ timestamp: 1 });
};


// Tạo conversation mới nếu chat lần đầu
const createConversationService = async (
  senderId: string,
  receiverId: string
) => {
  let conversation = await Conversation.findOne({
    members: { $all: [senderId, receiverId], $size: 2 },
  });

  if (!conversation) {
    conversation = await Conversation.create({
      members: [senderId, receiverId],
    });
  }

  return conversation;
};

export {
  createMessageService,
  getMessagesByConversationService,
  createConversationService,
};
