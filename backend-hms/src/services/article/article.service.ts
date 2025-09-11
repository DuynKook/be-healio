import getConnection from "config/connect.mongo";
import "dotenv/config";
import Article from "models/Article";

interface CreateArticleDto {
  title: string;
  slug: string;
  summary?: string;
  content?: string;
  thumbnail?: string;
  tags?: string[];
  category?: "Blog" | "Tư vấn" | "Tin tức";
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

export {
    findAllArticles,
    createArticle,
    updateArticle,
    updateArticleStatus,
};
