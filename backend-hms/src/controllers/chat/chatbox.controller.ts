import { Request, Response } from "express";
import {
  createConversationService,
  createMessageService,
  getChatListService,
  getMessagesByConversationService,
} from "services/chat/chatbox.service";

// Gửi tin nhắn
const saveMessageController = async (req: Request, res: Response) => {
  try {
    const { conversationId, senderId, content, file_url, message_type } =
      req.body;
    if (!conversationId || !senderId) {
      return res
        .status(400)
        .json({ success: false, error: "Missing conversationId or senderId" });
    }

    const message = await createMessageService({
      conversationId,
      senderId,
      content,
      file_url,
      message_type,
    });
    return res.status(201).json({ success: true, data: message });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

// Lấy tin nhắn theo conversation
const getMessagesController = async (req: Request, res: Response) => {
  try {
    const { conversationId } = req.params;
    if (!conversationId)
      return res
        .status(400)
        .json({ success: false, error: "Missing conversationId" });

    const messages = await getMessagesByConversationService(conversationId);
    return res.json({ success: true, data: messages });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

// Lấy danh sách chat của user
const getChatListController = async (req: Request, res: Response) => {
  try {
    const currentUser = req.user as { _id: string };
    if (!currentUser?._id)
      return res.status(400).json({ success: false, error: "Missing userId" });

    const chatList = await getChatListService(currentUser._id);
    return res.status(200).json({ success: true, data: chatList });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

// Tạo conversation mới nếu chat lần đầu
const createConversationController = async (req: Request, res: Response) => {
  try {
    const { senderId, receiverId } = req.body;
    console.log({ senderId, receiverId });
    if (!senderId || !receiverId)
      return res
        .status(400)
        .json({ success: false, error: "Missing user IDs" });

    const conversation = await createConversationService(senderId, receiverId);
    return res.status(200).json({ success: true, data: conversation });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

export {
  saveMessageController,
  getMessagesController,
  getChatListController,
  createConversationController,
};
