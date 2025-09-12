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

const fetchAllTimeSlots = () => {
  return axios.get(`/api/time-slot/get/time-slots`, getAuthHeader());
};
export { fetchAllTimeSlots };
