import getConnection from "config/connect.mongo";
import "dotenv/config";
import Article from "models/Article";
import mongoose from "mongoose";

interface CreateArticleDto {
  title: string;
  slug: string;
  summary?: string;
  content?: string;
  thumbnail?: string;
  tags?: string[];
  author: string; // required
  relatedDoctorIds?: string[];
  relatedDepartmentId?: string;
  topicId?: string;
  status?: "draft" | "pending_review" | "published" | "rejected";
  submittedAt?: Date;
  reviewedBy?: string;
  reviewedAt?: Date;
  rejectedReason?: string;
  attachments?: string[];
  seo?: {
    keywords?: string[];
    metaDescription?: string;
  };
}

interface UpdateArticleDto extends Partial<CreateArticleDto> {
  publishedAt?: Date;
}

const findAllArticles = async () => {
    return await Article.find()
    .populate("author", "fullName email")
    .populate("relatedDoctorIds", "fullName")
    .populate("relatedDepartmentId", "name")
    .populate("topicId", "name")
    .lean();
};

const createArticle = async (data: CreateArticleDto) => {
  const article = new Article(data);
  return await article.save();
};

const updateArticle = async (id: string, data: UpdateArticleDto) => {
  return await Article.findByIdAndUpdate(id, data, { new: true });
}

const updateArticleStatus = async (id: string, status: "draft" | "pending_review" | "published" | "rejected") => {
  const article = await Article.findById(id);
  if (!article) throw new Error("Không tìm thấy bài viết");

  article.status = status;
    if (status === "published") {
      article.publishedAt = new Date();
    }
  return await article.save();
};

//lấy tất cả bài viết theo id
const finArticleByID = async (authorId: string) => {
  // if (!mongoose.Types.ObjectId.isValid(authorId))
  //   throw new Error("authorId không hợp lệ");

  return await Article.find({ author: authorId }).sort({ createdAt: -1 });
};

//tạo bài viết bản nháp
const createArticleDraft = async (data: CreateArticleDto) => {
  const newArticle = await Article.create({
    ...data,
    status: "draft",
    relatedDoctorIds: data.relatedDoctorIds || [],
    relatedDepartmentId: data.relatedDepartmentId || null,
  });
  return newArticle;
};

// cập nhật bài viết bản nháp
const updateArticleDraft = async (id: string, updateData: UpdateArticleDto) => {
  const article = await Article.findById(id);
  if (!article) throw new Error("Không tìm thấy bài viết");

  // Nếu bài viết đã xuất bản thì khi chỉnh sửa sẽ chuyển trạng thái về pending_review
  if (article.status === "published") {
    article.status = "pending_review";
    article.submittedAt = new Date(); // ngày gửi duyệt mới
  } else if (article.status !== "draft") {
    throw new Error("Chỉ được sửa khi bài viết đang ở trạng thái draft hoặc đã xuất bản");
  }
  
  Object.assign(article, updateData);
  await article.save();
  return article;
};

//chuyển trạng thái sang chờ duyệt (từ draft -> pending_review)
const updateStatusArticleDraft = async (id: string) => {
  const article = await Article.findById(id);
  if (!article) throw new Error("Không tìm thấy bài viết");
  if (article.status !== "draft") 
    throw new Error("Chỉ có thể gửi duyệt khi bài viết đang ở trạng thái draft");

  article.status = "pending_review";
  article.submittedAt = new Date();
  await article.save();
  return article;
};

const updateStatusArticle = async (
  id: string,
  reviewerId: string,
  action: "approve" | "reject",
  rejectedReason?: string
) => {
  const article = await Article.findById(id);
  if (!article) throw new Error("Không tìm thấy bài viết");

  if (article.status !== "pending_review") {
    throw new Error("Chỉ có thể duyệt bài viết đang ở trạng thái chờ duyệt");
  }

  if (action === "approve") {
    article.status = "published";
    article.publishedAt = new Date();
  } else if (action === "reject") {
    article.status = "rejected";
    article.rejectedReason = rejectedReason || "Không có lý do";
  }

  if (reviewerId && mongoose.Types.ObjectId.isValid(reviewerId)) {
    article.reviewedBy = new mongoose.Types.ObjectId(reviewerId);
  }
  article.reviewedAt = new Date();

  return await article.save();
};

export {
    findAllArticles,
    createArticle,
    updateArticle,
    updateArticleStatus,
    finArticleByID,
    createArticleDraft,
    updateArticleDraft,
    updateStatusArticleDraft,
    updateStatusArticle
};
