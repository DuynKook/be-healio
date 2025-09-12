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

// Lấy tất cả Laboratory Test Item
const fetchAllLaboratoryTestItems = () => {
  return axios.get(`/api/laboratoryTestItem`, getAuthHeader());
};

// Lấy chi tiết 1 item theo ID
const fetchLaboratoryTestItemById = (id) => {
  return axios.get(`/api/laboratoryTestItem/${id}`, getAuthHeader());
};

// Tạo mới Laboratory Test Item
const createLaboratoryTestItem = (payload) => {
  return axios.post(`/api/laboratoryTestItem`, payload, getAuthHeader());
};

// Cập nhật kết quả item
const updateLaboratoryTestItemResult = (id, payload) => {
  return axios.put(`/api/laboratoryTestItem/${id}`, payload, getAuthHeader());
};

export {
  fetchAllLaboratoryTestItems,
  fetchLaboratoryTestItemById,
  createLaboratoryTestItem,
  updateLaboratoryTestItemResult,
};
