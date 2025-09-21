import mongoose from "mongoose";

const ArticleSchema = new mongoose.Schema(
  {
    //nội dung chính
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true }, //Đường dẫn SEO của bài viết (định danh duy nhất, phục vụ SEO/URL) Ví dụ: "5-luu-y-khi-di-kham-benh-lan-dau"
    summary: { type: String }, //tóm tắt ngắn
    content: { type: String },
    thumbnail: { type: String }, //Ảnh đại diện (thumbnail) của bài viết.

    //Phân loại & liên kết
    tags: [String],
    topicId: { type: mongoose.Schema.Types.ObjectId, ref: "ArticleTopic" },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    relatedDoctorIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    relatedDepartmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MedicalSpecialty",
    },

    // trạng thái bài viết
    status: {
      type: String,
      enum: ["draft", "pending_review", "published", "rejected"],
      default: "draft",
    },
    submittedAt: { type: Date }, // khi bác sĩ gửi duyệt
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // admin duyệt
    reviewedAt: { type: Date },
    rejectedReason: { type: String },
    isPublished: { type: Boolean, default: false },

    //thống kê và seo
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    attachments: [String],
    seo: {
      keywords: [String],
      metaDescription: String,
    },

    //thời gian xuất bản
    publishedAt: { type: Date },
  },
  { timestamps: true, collection: "articles" }
);

ArticleSchema.index({
  title: "text",
  summary: "text",
  content: "text",
  tags: "text",
});

const Article = mongoose.model("Article", ArticleSchema);
export default Article;
