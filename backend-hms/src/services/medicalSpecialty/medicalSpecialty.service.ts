import getConnection from "config/connect.mongo";
import "dotenv/config";
import MedicalSpecialty from "models/MedicalSpecialty";
import User from "models/Users";

const findAllSpecialties = async () => {
  return await MedicalSpecialty.find().lean();
};

const findSpecialtyById = async (id: string) => {
  const department = await MedicalSpecialty.findById(id).lean();
    if (!department) {
        throw new Error(`Department with id ${id} not found`);
    }
    return department;
};

const createSpecialty = async (data: {
  name: string;
  image?: string;
  description?: string;
}) => {
  const department = new MedicalSpecialty(data);
  return await department.save();
};

const updateSpecialty = async (
  id: string,
  data: {
    name?: string;
    image?: string;
    description?: string;
    status?: "active" | "inactive";
  }
) => {
  return await MedicalSpecialty.findByIdAndUpdate(id, data, { new: true });
};

const updateSpecialtyStatus = async (id: string) => {
  // Kiểm tra bác sĩ trong khoa
  const doctorCount = await User.countDocuments({
    departmentId: id,
    status: "active",
  });

  if (doctorCount > 0) {
    throw new Error(
      "Không thể xóa! Trong chuyên khoa này vẫn còn bác sĩ hoạt động."
    );
  }

  return await MedicalSpecialty.findByIdAndUpdate(
    id,
    { status: "inactive" },
    { new: true }
  );
};

export {
    findAllSpecialties,
    findSpecialtyById,
    createSpecialty,
    updateSpecialty,
    updateSpecialtyStatus
};
