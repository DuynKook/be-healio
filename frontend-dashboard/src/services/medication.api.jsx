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

export { fetchListMedications, getReplacementSuggestions };
