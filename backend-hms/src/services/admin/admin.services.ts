import getConnection from "config/connect.mongo";
import "dotenv/config";
import bcrypt from "bcrypt";
import MedicalSpecialty from "models/MedicalSpecialty";
import Position from "models/Position";
import Role from "models/Roles";
import User from "models/Users";
import Article from "models/Article";
import ArticleTopic from "models/ArticleTopic";
import { sendWelcomeEmail } from "../email/email.services";

// ================== Chuyên khoa ================== //
const getListDepartment = async () => {
  return await MedicalSpecialty.find().lean();
};

const createDepartment = async (data: {
  name: string;
  image?: string;
  description?: string;
}) => {
  const department = new MedicalSpecialty(data);
  return await department.save();
};

const updateDepartment = async (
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

const capNhatTrangThaiChuyenKhoa = async (id: string) => {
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


// ================== Bài viết ================== //
const layBaiViet = async () => {
  return await Article.find()
    .populate("author", "name email")
    .populate("relatedDoctorIds", "name")
    .populate("relatedDepartmentId", "name")
    .populate("topicId", "name")
    .lean();
};

const themBaiViet = async (data: {
  title: string;
  slug?: string;
  summary?: string;
  content?: string;
  thumbnail?: string;
  tags?: string[];
  category?: "Blog" | "Tư vấn" | "Tin tức";
  author?: string;
  relatedDoctorIds?: string[];
  relatedDepartmentId?: string;
  topicId?: string;
  isPublished?: boolean;
}) => {
  const article = new Article(data);
  return await article.save();
};

const capNhatBaiViet = async (
  id: string,
  data: {
    title?: string;
    slug?: string;
    summary?: string;
    content?: string;
    thumbnail?: string;
    tags?: string[];
    category?: "Blog" | "Tư vấn" | "Tin tức";
    author?: string;
    relatedDoctorIds?: string[];
    relatedDepartmentId?: string;
    topicId?: string;
    isPublished?: boolean;
    publishedAt?: Date;
  }
) => {
  return await Article.findByIdAndUpdate(id, data, { new: true });
};

const capNhatTrangThaiXuatBan = async (id: string) => {
  const article = await Article.findById(id);
  if (!article) throw new Error("Không tìm thấy bài viết");

  article.isPublished = !article.isPublished;
  return await article.save();
};

// ================== Chủ đề bài viết ================== //
const layChuDeBaiViet = async () => {
  return await ArticleTopic.find().lean();
};

const themChuDeBaiViet = async (data: {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isactive?: boolean;
}) => {
  const topic = new ArticleTopic(data);
  return await topic.save();
};

const capNhatChuDeBaiViet = async (
  id: string,
  data: {
    name?: string;
    slug?: string;
    description?: string;
    image?: string;
    isactive?: boolean;
  }
) => {
  return await ArticleTopic.findByIdAndUpdate(id, data, { new: true });
};

const capNhatTrangThaiChuDe = async (id: string) => {
  const topic = await ArticleTopic.findById(id);
  if (!topic) throw new Error("Không tìm thấy chủ đề");
  topic.isactive = !topic.isactive;
  return await topic.save();
};

// ================== Export ================== //
export {
  // Chuyên khoa
  getListDepartment,
  createDepartment,
  updateDepartment,
  capNhatTrangThaiChuyenKhoa,

  // Bài viết
  layBaiViet,
  themBaiViet,
  capNhatBaiViet,
  capNhatTrangThaiXuatBan,

  // Chủ đề
  layChuDeBaiViet,
  themChuDeBaiViet,
  capNhatChuDeBaiViet,
  capNhatTrangThaiChuDe,
};
