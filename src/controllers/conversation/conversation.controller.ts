import { Request, Response } from "express";
import { createConversationService, getChatListService } from "services/conversation/conversation.service";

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
  getChatListController,
  createConversationController,
};
