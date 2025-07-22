import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true, // ví dụ: 'Trưởng khoa', 'Bác sĩ điều trị'
    },
    image: {
      type: String,
    },
    description: {
      type: String,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    embedding: {
      type: [Number], // hoặc Array nếu bạn dùng kiểu cũ
      default: [],
    },
  },
  {
    timestamps: true,
    collection: "departments",
  }
);

departmentSchema.index({
  name: "text",
  description: "text",
});
const Department = mongoose.model("Department", departmentSchema);
export default Department;
