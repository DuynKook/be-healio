import { Request, Response } from "express";
import { geminiSuggestKeyword } from "services/gemini/ai.gemini.service";
import { searchAllCollections } from "services/search/search.service";

const globalSearch = async (req: Request, res: Response) => {
  const keyword = req.query.keyword as string;

  if (!keyword) {
    return res.status(400).json({ error: "Missing keyword" });
  }

  try {
    const results = await searchAllCollections(keyword);

    // Tạo gợi ý từ dữ liệu tìm được
    const keywordSuggestions = extractKeywordSuggestions(results);

    // Luôn gọi gemini, nhưng fallback nếu nó fail
    const aiSuggestions = await geminiSuggestKeyword(keyword, results);
    const mergedSuggestions = [
      ...new Set([...keywordSuggestions, ...aiSuggestions]), // gộp & loại trùng
    ];

    return res.json({ results, suggestions: mergedSuggestions });
  } catch (error) {
    console.error("Search error:", (error as Error).message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const extractKeywordSuggestions = (results: any) => {
  const suggestions = [];

  for (const doctor of results.doctors) {
    if (doctor.fullName) suggestions.push(doctor.fullName);
    if (doctor.description)
      suggestions.push(...doctor.description.split(" ").slice(0, 5));
    if (doctor.email) suggestions.push(doctor.email.split("@")[0]);

    if (doctor.departmentId?.name) suggestions.push(doctor.departmentId.name);
    if (doctor.departmentId?.description)
      suggestions.push(
        ...doctor.departmentId.description.split(" ").slice(0, 5)
      );

    if (doctor.positionId?.name) suggestions.push(doctor.positionId.name);
    if (doctor.positionId?.description)
      suggestions.push(...doctor.positionId.description.split(" ").slice(0, 5));
  }

  for (const article of results.articles) {
    if (article.title) suggestions.push(article.title);
    if (article.tags) suggestions.push(...article.tags);
  }

  for (const dep of results.departments) {
    if (dep.name) suggestions.push(dep.name);
    if (dep.description)
      suggestions.push(...dep.description.split(" ").slice(0, 5));
  }

  for (const pos of results.positions) {
    if (pos.name) suggestions.push(pos.name);
    if (pos.description)
      suggestions.push(...pos.description.split(" ").slice(0, 5));
  }

  return [...new Set(suggestions.map((x) => x.trim()))]
    .filter(Boolean)
    .slice(0, 10); // giới hạn số lượng gợi ý
};

export { globalSearch };
