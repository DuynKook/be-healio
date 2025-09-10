import { NextFunction, Request, Response } from "express";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import {
  getAllTimeSlots,
  getArticle,
  getDanhMucChanDoanHinhAnh,
  getDanhMucXetNghiem,
  getDepartmentById,
  getDoctorsByDepartmentID,
  getListDepartment,
  getListDoctor,
  getPriceList,
  getPriceListByDepartmentId,
  getPriceListByDoctorId,
  searchAllCollections,
} from "src/services/common/common.services";
import { geminiSuggestKeyword } from "src/services/gemini/ai.gemini.service";

const getDoctorByDeptID = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const doctors = await getDoctorsByDepartmentID(id);
    res.status(200).json({ data: doctors });
    return;
  } catch (error) {
    console.error("Error fetching work schedules:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getDepartment = async (req: Request, res: Response) => {
  try {
    const departments = await getListDepartment(); // Lấy danh sách phòng ban từ service

    res.status(200).json({ data: departments }); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error viewing user:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

const getDeptByID = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const department = await getDepartmentById(id);
    res.status(200).json({ data: department });
    return;
  } catch (error) {
    console.error("Error fetching department:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getListTimeSlots = async (req: Request, res: Response) => {
  try {
    const timeSlots = await getAllTimeSlots(); // Lấy danh sách thời gian từ service
    res.status(200).json({ data: timeSlots }); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error fetching time slots:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getAllDoctors = async (req: Request, res: Response) => {
  try {
    const doctors = await getListDoctor(); // Lấy danh sách bác sĩ từ service
    res.status(200).json({ data: doctors }); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error viewing doctors:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

const getAllPriceLists = async (req: Request, res: Response) => {
  try {
    const priceLists = await getPriceList(); // Lấy danh sách bảng giá từ service
    res.status(200).json({ data: priceLists }); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error fetching price lists:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getPriceByDepartmentId = async (req: Request, res: Response) => {
  const { id: departmentId } = req.params;
  try {
    const priceList = await getPriceListByDepartmentId(departmentId);
    res.status(200).json({ data: priceList });
    return;
  } catch (error) {
    console.error("Error fetching price list by department ID:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getPriceByDoctorId = async (req: Request, res: Response) => {
  const { doctorId } = req.params;
  try {
    const priceList = await getPriceListByDoctorId(doctorId);
    res.status(200).json({ data: priceList });
    return;
  } catch (error) {
    console.error("Error fetching price list by doctor ID:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getListArticles = async (req: Request, res: Response) => {
  try {
    const articles = await getArticle();
    res.status(200).json({ data: articles });
    return;
  } catch (error) {
    console.error("Error fetching articles:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const globalSearch = async (req: Request, res: Response) => {
  const keyword = req.query.keyword as string;

  if (!keyword) {
    return res.status(400).json({ error: "Missing keyword" });
  }

  try {
    const results = await searchAllCollections(keyword);

    // Tạo gợi ý từ dữ liệu tìm được
    const keywordSuggestions = extractKeywordSuggestions(results);

    // Luôn gọi gemini, nhưng fallback nếu nó fail
    const aiSuggestions = await geminiSuggestKeyword(keyword, results);
    const mergedSuggestions = [
      ...new Set([...keywordSuggestions, ...aiSuggestions]), // gộp & loại trùng
    ];

    return res.json({ results, suggestions: mergedSuggestions });
  } catch (error) {
    console.error("Search error:", (error as Error).message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const extractKeywordSuggestions = (results: any) => {
  const suggestions = [];

  for (const doctor of results.doctors) {
    if (doctor.fullName) suggestions.push(doctor.fullName);
    if (doctor.description)
      suggestions.push(...doctor.description.split(" ").slice(0, 5));
    if (doctor.email) suggestions.push(doctor.email.split("@")[0]);

    if (doctor.departmentId?.name) suggestions.push(doctor.departmentId.name);
    if (doctor.departmentId?.description)
      suggestions.push(
        ...doctor.departmentId.description.split(" ").slice(0, 5)
      );

    if (doctor.positionId?.name) suggestions.push(doctor.positionId.name);
    if (doctor.positionId?.description)
      suggestions.push(...doctor.positionId.description.split(" ").slice(0, 5));
  }

  for (const article of results.articles) {
    if (article.title) suggestions.push(article.title);
    if (article.tags) suggestions.push(...article.tags);
  }

  for (const dep of results.departments) {
    if (dep.name) suggestions.push(dep.name);
    if (dep.description)
      suggestions.push(...dep.description.split(" ").slice(0, 5));
  }

  for (const pos of results.positions) {
    if (pos.name) suggestions.push(pos.name);
    if (pos.description)
      suggestions.push(...pos.description.split(" ").slice(0, 5));
  }

  return [...new Set(suggestions.map((x) => x.trim()))]
    .filter(Boolean)
    .slice(0, 10); // giới hạn số lượng gợi ý
};

const getDMXetNghiem = async (req: Request, res: Response) => {
  try {
    const danhMucXetNghiem = await getDanhMucXetNghiem();
    res.status(200).json({ data: danhMucXetNghiem });
    return;
  } catch (error) {
    console.error("Error fetching danh muc xet nghiem:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getDMChanDoanHinhAnh = async (req: Request, res: Response) => {
  try {
    const danhMucChanDoanHinhAnh = await getDanhMucChanDoanHinhAnh();
    res.status(200).json({ data: danhMucChanDoanHinhAnh });
    return;
  } catch (error) {
    console.error("Error fetching danh muc chan doan hinh anh:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};
export {
  getDoctorByDeptID,
  getDepartment,
  getDeptByID,
  getListTimeSlots,
  getAllDoctors,
  getAllPriceLists,
  getPriceByDepartmentId,
  getPriceByDoctorId,
  getListArticles,
  globalSearch,
  getDMXetNghiem,
  getDMChanDoanHinhAnh,
};
