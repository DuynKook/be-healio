import mongoose from "mongoose";
import getConnection from "config/connect.mongo";

const ArticleTopicSchema = new mongoose.Schema(
  {
    /** ========== THÔNG TIN CHÍNH ========== */
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String },
    image: { type: String }, // banner nếu có

    /** ========== TRẠNG THÁI ========== */
    isActive: { type: Boolean, default: true },

    /** ========== AI/SEARCH SUPPORT ========== */
    embedding: {
      type: [Number],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: "article_topics",
  }
);

ArticleTopicSchema.index({
  name: "text",
  description: "text",
});

const ArticleTopic = mongoose.model("ArticleTopic", ArticleTopicSchema);
export default ArticleTopic;
