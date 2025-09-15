import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true }, // Họ và tên
    gender: { type: Boolean }, // Giới tính (true = Nam, false = Nữ)
    dateOfBirth: { type: Date }, // Ngày sinh
    phone: { type: String }, // Số điện thoại
    email: { type: String, unique: true, required: true }, // Email (unique, bắt buộc)
    address: { type: String }, // Địa chỉ
    avatar: { type: String, default: "default-avatar.png" }, // Ảnh đại diện (mặc định)

    username: { type: String, unique: true }, // Tên đăng nhập
    password: { type: String, select: false }, // Mật khẩu
    accountType: { type: String }, // Loại tài khoản (ví dụ: system, google, facebook)

    roleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Role",
      required: true, // Quyền (Role bắt buộc)
    },
    positionId: [{ type: mongoose.Schema.Types.ObjectId, ref: "Position" }], // Vị trí công việc/Chức vụ (nếu có)
    departmentId: [
      { type: mongoose.Schema.Types.ObjectId, ref: "MedicalSpecialty" },
    ], // Phòng ban

    status: {
      type: String,
      enum: ["not_created", "active", "inactive"],
      default: "active", // Trạng thái hoạt động
    },

    description: { type: String }, // Ghi chú / mô tả thêm
  },
  {
    timestamps: true, // Tự động thêm createdAt, updatedAt
    collection: "users",
  }
);

// Index hỗ trợ tìm kiếm nhanh
userSchema.index({
  fullName: "text",
  email: "text",
  address: "text",
});

const User = mongoose.model("User", userSchema);
export default User;
