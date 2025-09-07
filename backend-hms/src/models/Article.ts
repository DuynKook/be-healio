import mongoose from "mongoose";

const ArticleSchema = new mongoose.Schema(
  {
    /** ================== NỘI DUNG CHÍNH ================== */
    title: String,
    slug: { type: String, required: true, unique: true },
    summary: String,
    content: String,
    thumbnail: String,

    /** ================== PHÂN LOẠI & LIÊN KẾT ================== */
    tags: [String],
    category: { type: String, enum: ["Blog", "Tư vấn", "Tin tức"] },
    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ArticleTopic",
      required: false,
    },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    relatedDoctorIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    relatedDepartmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MedicalSpecialty",
    },

    /** ================== AI/SEARCH SUPPORT ================== */
    embedding: {
      type: [Number],
      default: [],
    },

    /** ================== TRẠNG THÁI & THỜI GIAN ================== */
    isPublished: { type: Boolean, default: true },
    publishedAt: { type: Date, default: Date.now },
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
