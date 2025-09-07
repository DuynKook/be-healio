import mongoose from "mongoose";

const medicalSpecialtySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true, // ví dụ: 'Tim mạch', 'Nội tiết', 'Nhi khoa'
    },
    image: {
      type: String, // icon hoặc hình ảnh đại diện cho chuyên khoa
    },
    description: {
      type: String,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    // specialty: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: "MedicalSpecialty",
    // }, // thuộc khoa nào

    embedding: {
      type: [Number], // dùng cho tìm kiếm semantic, AI gợi ý
      default: [],
    },
  },
  {
    timestamps: true,
    collection: "medical_specialties",
  }
);

// hỗ trợ tìm kiếm toàn văn bản
medicalSpecialtySchema.index({
  name: "text",
  description: "text",
});

const MedicalSpecialty = mongoose.model(
  "MedicalSpecialty",
  medicalSpecialtySchema
);

export default MedicalSpecialty;
