import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Đổi mật khẩu (update-account)
const changeUserPassword = (id, oldPassword, newPassword, newUsername) => {
  return axios.put(
    "/api/user/update-account",
    { id, oldPassword, newPassword, newUsername },
    getAuthHeader()
  );
};

// Quên mật khẩu (nếu có)
const forgotPassword = (email) => {
  return axios.post("/api/user/auth/forgot-password", { email }, getAuthHeader());
};


// Lấy thông tin user theo ID (public)
const getUserById = (id) => {
  return axios.get(`/api/user/view-user/${id}`);
};

// Cập nhật thông tin user
const updateUserInfo = (data) => {
  return axios.put("/api/user/update-user", data, getAuthHeader());
};

// Lấy tất cả user
const fetchListUser = () => {
  return axios.get("/api/user/all", getAuthHeader());
};

// Tìm kiếm user
const searchUser = (keyword) => {
  return axios.get(
    `/api/user/search?keyword=${encodeURIComponent(keyword)}`,
    getAuthHeader()
  );
};

// Lấy tất cả bác sĩ
const getAllDoctors = () => {
  return axios.get("/api/user/all-doctors", getAuthHeader());
};

// Lấy bác sĩ theo khoa
const getListBacSiByKhoa = (khoaId) => {
  return axios.get(
    `/api/user/doctors-by-department/${khoaId}`,
    getAuthHeader()
  );
};

// Lấy tất cả trưởng khoa
const getAllTruongKhoa = () => {
  return axios.get("/api/user/department-heads", getAuthHeader());
};

// HRM - Quản lý nhân sự
const createNhanSu = (userData) => {
  return axios.post("/api/user/staff/create", userData, getAuthHeader());
};

const updateNhanSu = (id, data) => {
  return axios.put(`/api/user/staff/update/${id}`, data, getAuthHeader());
};

const updateNhanSuStatus = (id, data) => {
  return axios.put(
    `/api/user/staff/update-status/${id}`,
    data,
    getAuthHeader()
  );
};

// Admin - Quản lý tài khoản
const createUserByAdmin = (userData) => {
  return axios.post("/api/user/admin/create-user", userData, getAuthHeader());
};

const updateUserAccountByAdmin = (id, data) => {
  return axios.put(
    `/api/user/admin/update-account/${id}`,
    data,
    getAuthHeader()
  );
};

const deactivateUserAccountByAdmin = (id, data) => {
  return axios.put(
    `/api/user/admin/deactivate-account/${id}`,
    data,
    getAuthHeader()
  );
};

const deleteUserByAdmin = (id) => {
  return axios.delete(`/api/user/admin/delete-user/${id}`, getAuthHeader());
};

export {
  changeUserPassword,
  forgotPassword,
  getUserById,
  updateUserInfo,
  fetchListUser,
  searchUser,
  getAllDoctors,
  getListBacSiByKhoa,
  getAllTruongKhoa,
  createNhanSu,
  updateNhanSu,
  updateNhanSuStatus,
  createUserByAdmin,
  updateUserAccountByAdmin,
  deactivateUserAccountByAdmin,
  deleteUserByAdmin,
};
