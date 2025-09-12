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

const fetchPriceList = () => {
  return axios.get(`/api/price-lists`);
};

const fetchPriceByDepartment = (departmentId) => {
  return axios.get(`/api/price-lists/${departmentId}`);
};

export { fetchPriceList, fetchPriceByDepartment };
