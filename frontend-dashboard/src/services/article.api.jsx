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

const createBaiViet = (data) => {
  return axios.post("/api/article/create-article", data, getAuthHeader());
};

const updateBaiViet = (_id, data) => {
  return axios.put(`/api/article/update-article/${_id}`, data, getAuthHeader());
};

const fetchAllBaiViet = async () => {
  return axios.get(`/api/article/get-all-articles`, getAuthHeader());
};

const updateArticlePublishStatus = (id, isPublished) => {
  return axios.put(
    `/api/article/update-status-article}/${id}/publish-status`,
    { isPublished },
    getAuthHeader()
  );
};

export {
  fetchAllBaiViet,
  createBaiViet,
  updateBaiViet,
  updateArticlePublishStatus,
};
