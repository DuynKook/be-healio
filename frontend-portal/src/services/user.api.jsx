import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};
// Đổi mật khẩu (Cập nhật tài khoản)
const changeUserPassword = (id, oldPassword, newPassword, newUsername) => {
  // BE: PUT /api/user/update-account
  return axios.put("/api/user/update-account", {
    id,
    oldPassword,
    newPassword,
    newUsername,
  });
};

// Lấy thông tin user theo ID (public)
const getUserById = (id) => {
  // BE: GET /api/user/view-user/:id
  return axios.get(`/api/user/view-user/${id}`);
};

// Cập nhật thông tin user
const updateUserInfo = ({
  id,
  fullName,
  gender,
  dateOfBirth,
  phone,
  email,
  address,
  avatar,
  price,
  positionId,
  departmentId,
}) => {
  // BE: PUT /api/user/update-user
  return axios.put("/api/user/update-user", {
    id,
    fullName,
    gender, // boolean
    dateOfBirth,
    phone,
    email,
    address,
    avatar,
    price,
    positionId,
    departmentId,
  });
};

// Lấy danh sách tất cả bác sĩ
const fetchAllDoctor = async () => {
  // BE: GET /api/user/all-doctors
  return axios.get(`/api/user/all-doctors`);
};

// Lấy danh sách bác sĩ theo khoa
const fetchDoctorByDepartment = (id) => {
  // BE: GET /api/user/doctors-by-department/:id
  return axios.get(`/api/user/doctors-by-department/${id}`);
};

const fetchListUser = () => {
  return axios.get("/api/user/all", getAuthHeader());
};
export {
  changeUserPassword,
  getUserById,
  updateUserInfo,
  fetchAllDoctor,
  fetchDoctorByDepartment,
  fetchListUser,
};
