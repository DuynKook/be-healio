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

const fetchDanhMucXetNghiem = () => {
  return axios.get(`/api/labTestCategory/`, getAuthHeader());
};

const createDanhMucXetNghiem = (payload) => {
  return axios.post(`/api/labTestCategory/`, payload, getAuthHeader());
};

const updateDanhMucXetNghiem = (id, payload) => {
  return axios.put(`/api/labTestCategory/${id}`, payload, getAuthHeader());
};

export {
  fetchDanhMucXetNghiem,
  createDanhMucXetNghiem,
  updateDanhMucXetNghiem,
};
