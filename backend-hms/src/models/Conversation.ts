import mongoose, { Schema } from "mongoose";

const conversationSchema = new Schema(
  {
    members: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
    lastMessage: { type: Schema.Types.ObjectId, ref: "ChatMessage" },
  },
  { timestamps: true }
);

export default mongoose.model("Conversation", conversationSchema);
