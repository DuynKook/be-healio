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

const fetchAllDepartments = () => {
  return axios.get(`/api/medical-specialty/get-all-specialty`);
};

const fetchDepartmentByID = (id) => {
  return axios.get(`/api/medical-specialty/get-specialty-by-id/${id}`);
};

export { fetchAllDepartments, fetchDepartmentByID };
