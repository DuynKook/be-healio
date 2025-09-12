import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

const getDanhSachCaLamViec = () => {
  return axios.get(`/api/shifts`, getAuthHeader());
};

export { getDanhSachCaLamViec };
