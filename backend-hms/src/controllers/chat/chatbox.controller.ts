import { Request, Response } from "express";
import {
  createMessageService,
  getMessagesByConversationService,
} from "services/chat/chatbox.service";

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

export { saveMessageController, getMessagesController };
