import getConnection from "config/connect.mongo";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trườn
import MedicalSpecialty from "models/MedicalSpecialty";
import Role from "models/Roles";
import User from "models/Users";
import ArticleTopic from "models/ArticleTopic";
import Article from "models/Article";
import Position from "models/Position";
import LabTestCategory from "models/LabTestCategory";
import ImagingDiagnosticCategory from "models/ImagingDiagnosticCategory";

const searchAllCollections = async (query: string) => {
  const keywordRegex = new RegExp(query, "i");

  const doctorRoleId =
    process.env.BACSI || (await Role.findOne({ roleName: "BacSi" }))?._id;
  if (!doctorRoleId) throw new Error("BacSi role not found");

  const [doctors, articles, departments, positions, topics] = await Promise.all(
    [
      // 1. Tìm bác sĩ theo tên, email, địa chỉ, mô tả
      User.find({
        roleId: doctorRoleId,
        $or: [
          { fullName: keywordRegex },
          { email: keywordRegex },
          { address: keywordRegex },
          { description: keywordRegex },
        ],
      })
        .populate({ path: "departmentId", select: "name description" })
        .populate({ path: "positionId", select: "name description" })
        .select(
          "fullName email phone avatar description price departmentId positionId"
        )
        .limit(5)
        .lean(),

      // 2. Tìm bài viết
      Article.find({ $text: { $search: query } })
        .limit(5)
        .lean(),

      // 3. Tìm chuyên khoa (theo tên & mô tả)
      MedicalSpecialty.find({
        $or: [{ name: keywordRegex }, { description: keywordRegex }],
      })
        .limit(5)
        .lean(),

      // 4. Tìm chức vụ (theo tên & mô tả)
      Position.find({
        $or: [{ name: keywordRegex }, { description: keywordRegex }],
      })
        .limit(5)
        .lean(),

      // 5. Tìm chủ đề bài viết
      ArticleTopic.find({ $text: { $search: query } })
        .limit(5)
        .lean(),
    ]
  );

  return {
    doctors: doctors.map((d) => ({ ...d, type: "doctor" })),
    articles: articles.map((a) => ({ ...a, type: "article" })),
    departments: departments.map((dep) => ({ ...dep, type: "specialty" })),
    positions: positions.map((pos) => ({ ...pos, type: "position" })), // thêm positions
    topics: topics.map((t) => ({ ...t, type: "topic" })),
  };
};

export { searchAllCollections };
