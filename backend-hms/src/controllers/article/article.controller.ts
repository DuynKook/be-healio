import { NextFunction, Request, Response } from "express";
import { 
    findAllArticles,
    createArticle,
    updateArticle,
    updateArticleStatus
} from "services/article/article.services";

// lay bai viet
const getAllArticles = async (req: Request, res: Response) => {
  try {
    const articles = await findAllArticles();
    res.status(200).json({ success: true, data: articles });
  } catch (error: any) {
    console.error("Error getting articles:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// Thêm bài viết
const postCreateArticle = async (req: Request, res: Response) => {
  try {
    const article = await createArticle(req.body);
    res.status(201).json({ success: true, data: article });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Cập nhật bài viết
const putUpdateArticle = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const article = await updateArticle(id, req.body);
    if (!article)
      return res
        .status(404)
        .json({ success: false, message: "Bài viết không tồn tại" });
    res.json({ success: true, data: article });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

const putUpdateStatusArticle = async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, message: "Thiếu status" });
    }
    const article = await updateArticleStatus(req.params.id, status);
    res.json({ success: true, data: article });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export {
  getAllArticles,
  postCreateArticle,
  putUpdateArticle,
  putUpdateStatusArticle,
};
