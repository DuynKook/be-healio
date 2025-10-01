import { Request, Response } from "express";
import { fetchAIResponse, getChatHistoryService } from "services/gemini/ai.gemini.service";

// Đây là static description của hệ thống để AI tham khảo
const SYSTEM_STATIC_DESCRIPTION = `
Hệ thống bệnh viện với đầy đủ chức năng: quản lý bệnh nhân, bác sĩ, đặt lịch khám, thanh toán,
quy trình khám trực tuyến, chatbot AI hỗ trợ, và quản lý dữ liệu nội bộ.
`.trim();

const handleChat = async (req: Request, res: Response) => {
  const { userId, message, doctors, departments, articles } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message là bắt buộc" });
  }

  // Nếu chưa có userId, tạo tạm
  const uid = userId || `guest_${Date.now()}`;

  try {
    // Chuẩn bị systemContext cho AI
    const systemContext = {
      doctors, // danh sách bác sĩ hiện có (tùy chọn)
      departments, // danh sách chuyên khoa (tùy chọn)
      articles, // danh sách bài viết (tùy chọn)
      staticDescription: SYSTEM_STATIC_DESCRIPTION,
    };

    const result = await fetchAIResponse(uid, message, systemContext);
    res.json(result);
  } catch (err: any) {
    console.error(" Chatbot error:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
};

const getChatHistory = async (req: Request, res: Response) => {
  const { userId } = req.params;

  if (!userId) return res.status(400).json({ error: "userId là bắt buộc" });

  try {
    const history = await getChatHistoryService(userId);
    res.json(history);
  } catch (err: any) {
    console.error(" Error getChatHistory:", err.message);
    res.status(500).json({ error: "Lỗi khi lấy lịch sử chat" });
  }
};

export { handleChat, getChatHistory };
