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

const fetchAllPatientProfiles = () => {
  return axios.get(`/api/patient-profiles/`, getAuthHeader());
};

export { fetchAllPatientProfiles };
