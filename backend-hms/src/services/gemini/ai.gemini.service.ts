import axios from "axios";
import dotenv from "dotenv";
import redisClient from "config/redis";
import { SYSTEM_STATIC_DESCRIPTION } from "config/systemDescription";

dotenv.config();

const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;

const geminiSuggestKeyword = async (
  keyword: string,
  contextResults: any
): Promise<string[]> => {
  const doctors = contextResults.doctors || [];
  const departments = contextResults.departments || [];
  const articles = contextResults.articles || [];

  const contextText = `
Dưới đây là kết quả tìm kiếm liên quan đến "${keyword}":

--- Bác sĩ ---
${doctors
  .map((d: any) => `- ${d.fullName} (${d.departmentId?.name || "?"})`)
  .join("\n")}

--- Chuyên khoa ---
${departments.map((d: any) => `- ${d.name}`).join("\n")}

--- Bài viết ---
${articles.map((a: any) => `- ${a.title}`).join("\n")}

Dựa trên kết quả trên, hãy gợi ý tối đa 5 từ khóa tìm kiếm liên quan trong lĩnh vực y tế. Chỉ trả về danh sách từ khóa, không giải thích.
`.trim();

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: contextText }],
          },
        ],
      }),
    }
  );

  const data = await response.json();

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const suggestions = rawText
    .split(/\n|,|-/) 
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .slice(0, 5);

  return suggestions;
};

const fetchAIResponse = async (
  userId: string,
  promptText: string,
  systemContext: {
    doctors?: { fullName: string; departmentName?: string }[];
    departments?: { name: string }[];
    articles?: { title: string }[];
    staticDescription: string;
  }
) => {
  // ------------------- Interfaces -------------------
  type ChatMessage = { role: "user" | "assistant"; text: string };

  try {
    const chatHistoryKey = `chat:${userId}`;

    // Lấy lịch sử chat từ Redis
    const rawHistory = await redisClient.get(chatHistoryKey);
    let chatHistory: ChatMessage[] = [];
    if (rawHistory) {
      try { chatHistory = JSON.parse(rawHistory.toString()); } catch {}
    }

    // Thêm câu hỏi mới
    chatHistory.push({ role: "user", text: promptText });

    // Context động
    const dynamicContext = `
      Dữ liệu động hiện tại:

      --- Bác sĩ ---
      ${(systemContext.doctors || []).map(d => `- ${d.fullName} (${d.departmentName || "?"})`).join("\n")}

      --- Chuyên khoa ---
      ${(systemContext.departments || []).map(d => `- ${d.name}`).join("\n")}

      --- Bài viết ---
      ${(systemContext.articles || []).map(a => `- ${a.title}`).join("\n")}
      `.trim();

          // Full prompt gửi AI
          const fullPrompt = `
      Bạn là trợ lý ảo của hệ thống bệnh viện.

      Thông tin hệ thống (static):
      ${systemContext?.staticDescription || SYSTEM_STATIC_DESCRIPTION}

      Dữ liệu động:
      ${dynamicContext}

      Lịch sử hội thoại:
      ${chatHistory.map(msg => `${msg.role}: ${msg.text}`).join("\n")}

      Hãy trả lời người dùng chi tiết, đầy đủ, dễ hiểu.
      Nếu câu hỏi liên quan đến dữ liệu động, lấy từ đó.
      Nếu không có trong dữ liệu, trả lời dựa trên mô tả static.
      Trả lời dưới dạng hướng dẫn, thông tin hoặc danh sách nếu cần.
      `.trim();

    // Gọi Gemini API
    const response = await axios.post(
      GEMINI_API_URL,
      { contents: [{ parts: [{ text: fullPrompt }] }] },
      { headers: { "Content-Type": "application/json" } }
    );

    const aiResponse = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response from AI";

    // Lưu phản hồi vào Redis
    chatHistory.push({ role: "assistant", text: aiResponse });
    await redisClient.setex(chatHistoryKey, 3600, JSON.stringify(chatHistory));

    return { response: aiResponse, history: chatHistory };
  } catch (error: any) {
    console.error("Error calling Gemini API or Redis:", error.response?.data || error.message);
    throw error;
  }
};

const getChatHistoryService = async (userId: string) => {
  // ------------------- Interface -------------------
  type ChatMessage = { role: "user" | "assistant"; text: string };

  const chatHistoryKey = `chat:${userId}`;
  const rawHistory = await redisClient.get(chatHistoryKey);

  let history: ChatMessage[] = [];
  if (rawHistory) {
    try {
      history = JSON.parse(rawHistory.toString());
    } catch {
      history = [];
    }
  }

  return history;
};

export { 
  geminiSuggestKeyword, 
  fetchAIResponse,
  getChatHistoryService,
};
