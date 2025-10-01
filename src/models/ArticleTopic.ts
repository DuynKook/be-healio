import mongoose from "mongoose";
import getConnection from "config/connect.mongo";

const ArticleTopicSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String },
    image: { type: String },

    order: { type: Number, default: 0 },
    isactive: { type: Boolean, default: true },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, collection: "article_topics" }
);

ArticleTopicSchema.index({
  name: "text",
  description: "text",
});

const ArticleTopic = mongoose.model("ArticleTopic", ArticleTopicSchema);
export default ArticleTopic;
