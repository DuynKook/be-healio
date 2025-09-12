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

const fetchAllArticles = () => {
  return axios.get(`/api/article/get-all-articles`);
};

export { fetchAllArticles };
