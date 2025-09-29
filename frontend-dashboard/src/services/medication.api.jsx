import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Danh sách thuốc
const fetchListMedications = () => {
  return axios.get("/api/medications", getAuthHeader());
};

// Lấy gợi ý thuốc thay thế theo thành phần
const getReplacementSuggestions = (ingredient) => {
  return axios.get(
    `/api/medications/suggestions?ingredient=${ingredient}`,
    getAuthHeader()
  );
};

const createMedication = (data) => {
  return axios.post("/api/medications", data, getAuthHeader());
};
const updateMedication = (id, data) => {
  return axios.put(`/api/medications/${id}`, data, getAuthHeader());
};
const deleteMedication = (id) => {
  return axios.delete(`/api/medications/${id}`, getAuthHeader());
};

export {
  fetchListMedications,
  getReplacementSuggestions,
  createMedication,
  updateMedication,
  deleteMedication,
};
