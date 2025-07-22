import axios from "axios";
import dotenv from "dotenv";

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
    .split(/\n|,|-/) // tách dòng hoặc dấu phẩy hoặc gạch đầu dòng
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .slice(0, 5);

  return suggestions;
};

export { geminiSuggestKeyword };
