import getConnection from "config/connect.mongo";
import "dotenv/config";
import mongoose from "mongoose";
import PriceList from "models/PriceList";

// Lấy toàn bộ bảng giá
const findAllPriceLists = async () => {
  const priceList = await PriceList.find()
    .populate("departmentId")
    .populate("doctorId")
    .lean();

  return priceList;
};

// Lấy bảng giá theo khoa (không có bác sĩ, active = true)
const findPriceListByDepartmentId = async (departmentId: string) => {
  const priceList = await PriceList.find({
    departmentId,
    doctorId: { $exists: false },
    active: true,
  })
    .sort({ effectiveDate: -1 })
    .populate("departmentId", "name description")
    .lean();

  return priceList;
};

export { findAllPriceLists, findPriceListByDepartmentId };
