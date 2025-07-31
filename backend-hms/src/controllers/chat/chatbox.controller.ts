import {
  createMessageService,
  getChatListService,
  getMessagesByDoctorPatientService,
} from "services/chat/chatbox.service";
import { NextFunction, Request, Response } from "express";

const saveMessageController = async (req: Request, res: Response) => {
  try {
    const { lichhen_id, nguoigui_id, role, noidung, file_url, loaitinnhan, thoigian } =
      req.body;

    const message = await createMessageService({
      lichhen_id,
      nguoigui_id,
      role,
      noidung,
      file_url,
      loaitinnhan,
      thoigian,
    });

    return res.status(201).json({ success: true, data: message });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};
const getMessagesController = async (req: Request, res: Response) => {
  try {
    const { doctorId, patientId } = req.params; // Lấy từ URL params

    if (!doctorId || !patientId) {
      return res.status(400).json({
        success: false,
        error: "Thiếu doctorId hoặc patientId",
      });
    }

    const messages = await getMessagesByDoctorPatientService(
      doctorId,
      patientId
    );
    return res.json({ success: true, data: messages });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

const getChatListController = async (req: Request, res: Response) => {
  try {
    const currentUser = req.body; // nhận nguyên user object từ FE (_id, role)

    if (!currentUser || !currentUser._id || !currentUser.role) {
      return res
        .status(400)
        .json({ success: false, error: "Missing user data" });
    }

    const chatList = await getChatListService(currentUser);

    return res.status(200).json({
      success: true,
      data: chatList,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

export { saveMessageController, getMessagesController, getChatListController };
