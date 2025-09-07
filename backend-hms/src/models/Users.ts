import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    /** ========== THÔNG TIN CÁ NHÂN ========== */
    fullName: { type: String, required: true }, // Họ và tên
    gender: { type: Boolean }, // Giới tính (true = Nam, false = Nữ)
    dateOfBirth: { type: Date }, // Ngày sinh
    phone: { type: String }, // Số điện thoại
    email: { type: String, unique: true, required: true }, // Email (unique, bắt buộc)
    address: { type: String }, // Địa chỉ
    avatar: { type: String, default: "default-avatar.png" }, // Ảnh đại diện (mặc định)

    /** ========== TÀI KHOẢN HỆ THỐNG ========== */
    username: { type: String, unique: true }, // Tên đăng nhập
    password: { type: String }, // Mật khẩu
    accountType: { type: String }, // Loại tài khoản (ví dụ: admin, doctor, patient)

    /** ========== VAI TRÒ & PHÂN QUYỀN ========== */
    roleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Role",
      required: true, // Quyền (Role bắt buộc)
    },
    positionId: [{ type: mongoose.Schema.Types.ObjectId, ref: "Position" }], // Vị trí công việc (nếu có)
    departmentId: [{ type: mongoose.Schema.Types.ObjectId, ref: "MedicalSpecialty" }], // Phòng ban

    /** ========== TRẠNG THÁI ========== */
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active", // Trạng thái hoạt động
    },

    /** ========== THÔNG TIN BỔ SUNG ========== */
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
