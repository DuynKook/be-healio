import { Request, Response } from "express";
import {
  findAllPriceLists,
  findPriceListByDepartmentId,
} from "services/priceList/priceList.service";

const getAllPriceLists = async (req: Request, res: Response) => {
  try {
    const priceLists = await findAllPriceLists(); // Lấy danh sách bảng giá từ service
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
    const priceList = await findPriceListByDepartmentId(departmentId);
    res.status(200).json({ data: priceList });
    return;
  } catch (error) {
    console.error("Error fetching price list by department ID:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

export { getAllPriceLists, getPriceByDepartmentId };
