import mongoose from "mongoose";
const { Schema } = mongoose;

const PatientProfileSchema = new Schema(
  {
    // Tham chiếu đến người dùng (bệnh nhân)
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // hoặc 'PatientProfile'
      required: true,
    },
    
    fullName: { type: String, required: true }, // Họ và tên có dấu
    dateOfBirth: { type: Date, required: true }, // Ngày sinh
    phoneNumber: { type: String, required: true },
    gender: { type: Boolean },
    occupation: { type: String, required: true }, //nghề nghiệp
    identityNumber: { type: String, required: true, unique: true }, // CCCD/Passport
    email: { type: String, required: false },
    ethnicity: { type: String, required: false },
    insuranceNumber: { type: String, required: false, unique: true }, // Bảo hiểm y tế

    // Địa chỉ theo CCCD
    address: {
      province: { type: String, required: true }, //tỉnh
      district: { type: String, required: true }, //huyện
      ward: { type: String, required: true }, //phường
      streetDetail: { type: String, required: true }, // Số nhà, thôn xóm, tên đường
    },
  },
  {
    collection: "patient_profiles",
    timestamps: true,
  }
);

const PatientProfile = mongoose.model("PatientProfile", PatientProfileSchema);
export default PatientProfile;
