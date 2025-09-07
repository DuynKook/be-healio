import mongoose from "mongoose";
import { describe } from "node:test";

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    gender: { type: Boolean },
    dateOfBirth: { type: Date },
    phone: { type: String },
    email: { type: String, unique: true, required: true },
    address: { type: String },
    username: { type: String, unique: true },
    password: { type: String },
    accountType: { type: String },
    avatar: { type: String, default: "default-avatar.png" }, // Đường dẫn đến ảnh đại diện
    price: { type: Number, default: 0 }, // Giá dịch vụ
    status: { type: String, enum: ["not_created", "active", "inactive"], default: "not_created" },
    positionId: [{ type: mongoose.Schema.Types.ObjectId, ref: "Position" }],
    roleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Role",
      required: true,
    },
    departmentId: [{ type: mongoose.Schema.Types.ObjectId, ref: "Department" }],
    // Thông tin bổ sung
    description: { type: String },
  },
  {
    timestamps: true,
    collection: "users",
  }
);

userSchema.index({
  fullName: "text",
  email: "text",
  address: "text",
});
const User = mongoose.model("User", userSchema);
export default User;
