import axios from "utils/axios-customize";

// Hàm lấy token
const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Lấy tất cả hồ sơ bệnh nhân (admin/nhân sự)
const fetchAllPatientProfiles = () => {
  return axios.get(`/api/patient-profiles`, getAuthHeader());
};

// Lấy tất cả hồ sơ theo userId
const findPatientProfilesByUserID = (userId) => {
  return axios.get(`/api/patient-profiles/user/${userId}`, getAuthHeader());
};

// Lấy chi tiết hồ sơ theo id
const fetchPatientProfileById = (id) => {
  return axios.get(`/api/patient-profiles/${id}`, getAuthHeader());
};

// Cập nhật hồ sơ
const updatePatientProfile = (data) => {
  return axios.put(`/api/patient-profiles`, data, getAuthHeader());
};

// Tạo mới hồ sơ
const createPatientProfile = (data) => {
  return axios.post(`/api/patient-profiles`, data, getAuthHeader());
};

export {
  fetchAllPatientProfiles,
  findPatientProfilesByUserID,
  fetchPatientProfileById,
  updatePatientProfile,
  createPatientProfile,
};
