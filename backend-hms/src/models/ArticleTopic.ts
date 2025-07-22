import mongoose from "mongoose";
import getConnection from "config/connect.mongo";

const ArticleTopicSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String },
    image: { type: String }, // Banner nếu có
    isActive: { type: Boolean, default: true },
    embedding: {
      type: [Number], // hoặc Array nếu bạn dùng kiểu cũ
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

ArticleTopicSchema.index({
  name: "text",
  description: "text",
});

const ArticleTopic = mongoose.model("ArticleTopic", ArticleTopicSchema);
export default ArticleTopic;
