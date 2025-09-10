import getConnection from "config/connect.mongo";
import "dotenv/config";
import Position from "models/Position";
import User from "models/Users";

// Lấy danh sách tất cả chức vụ
const findAllPositions = async () => {
  return await Position.find().lean();
};

// Tạo mới chức vụ
const addNewPosition = async (data: { name: string; description?: string }) => {
  const position = new Position(data);
  return await position.save();
};

// Cập nhật thông tin chức vụ
const modifyPositionById = async (
  id: string,
  data: {
    name?: string;
    description?: string;
    status?: "active" | "inactive";
  }
) => {
  return await Position.findByIdAndUpdate(id, data, { new: true });
};

// Cập nhật trạng thái chức vụ (inactive) nếu không còn bác sĩ
const deactivatePositionById = async (id: string) => {
  const doctorCount = await User.countDocuments({
    positionId: id,
    status: "active",
  });

  if (doctorCount > 0) {
    throw new Error(
      "Không thể xóa! Trong chức vụ này vẫn còn bác sĩ hoạt động."
    );
  }

  return await Position.findByIdAndUpdate(
    id,
    { status: "inactive" },
    { new: true }
  );
};

export {
  findAllPositions,
  addNewPosition,
  modifyPositionById,
  deactivatePositionById
};
