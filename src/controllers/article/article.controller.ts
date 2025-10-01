import { NextFunction, Request, Response } from "express";
import { 
    findAllArticles,
    createArticle,
    updateArticle,
    updateArticleStatus,
    finArticleByID,
    createArticleDraft,
    updateArticleDraft,
    updateStatusArticleDraft,
    updateStatusArticle
} from "services/article/article.service";
import mongoose from "mongoose";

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

const getArticleByID = async (req: Request, res: Response) => {
  try {
    const articles = await finArticleByID(req.params.authorId);
    res.json({
      success: true,
      data: articles,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const postCreateArticleDraft = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const userId = user._id;
    const relatedDepartmentId = Array.isArray(user.departmentId) && user.departmentId.length > 0
      ? new mongoose.Types.ObjectId(user.departmentId[0])
      : null;

    const article = await createArticleDraft({
      ...req.body,
      author: userId,
      relatedDoctorIds: [userId],       // gán người tạo bài viết
      relatedDepartmentId,
    });
    res.status(201).json({
      success: true,
      message: "Tạo bài viết nháp thành công",
      data: article,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const putUpdateArticleDraft = async (req: Request, res: Response) => {
  try {
    const article = await updateArticleDraft(req.params.id, req.body);
    res.json({
      success: true,
      message: "Cập nhật bài viết nháp thành công",
      data: article,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const putUpdateStatusArticleDraft = async (req: Request, res: Response) => {
  try {
    const article = await updateStatusArticleDraft(req.params.id);
    res.json({
      success: true,
      message: "Đã gửi yêu cầu duyệt bài viết",
      data: article,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const putUpdateStatusArticle = async (req: Request, res: Response) => {
  try {
    const { action, rejectedReason } = req.body;
    const reviewerId = (req as any).user._id; 
    const article = await updateStatusArticle(req.params.id, reviewerId, action, rejectedReason);
    res.json({ success: true, data: article });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export {
  getAllArticles,
  postCreateArticle,
  putUpdateArticle,
  putUpdateStatusArticle,
  getArticleByID,
  postCreateArticleDraft,
  putUpdateArticleDraft,
  putUpdateStatusArticleDraft,
};
