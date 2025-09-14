import axios from "utils/axios-customize";

// Hàm lấy token
const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

// --- API call ---

// Lấy tất cả phòng ban / chuyên khoa (public, không cần token cũng được nếu backend cho phép)
const fetchAllDepartments = () => {
  return axios.get("/api/medical-specialty/get-all-specialty", getAuthHeader());
};

// Lấy thông tin chuyên khoa theo ID
const fetchDepartmentById = (id) => {
  return axios.get(
    `/api/medical-specialty/get-specialty-by-id/${id}`,
    getAuthHeader()
  );
};

// Tạo chuyên khoa mới (cần quyền QUANLYNHANSU)
const createDepartment = (data) => {
  return axios.post(
    "/api/medical-specialty/create-specialty",
    data,
    getAuthHeader()
  );
};

// Cập nhật chuyên khoa theo ID (cần quyền QUANLYNHANSU)
const updateDepartment = (id, data) => {
  return axios.put(
    `/api/medical-specialty/update-specialty/${id}`,
    data,
    getAuthHeader()
  );
};

// Xóa chuyên khoa theo ID (cần quyền QUANLYNHANSU)
const deleteDepartment = (id) => {
  return axios.delete(
    `/api/medical-specialty/delete-specialty/${id}`,
    getAuthHeader()
  );
};

export {
  fetchAllDepartments,
  fetchDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
