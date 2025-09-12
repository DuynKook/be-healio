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

const fetchAllArticleTopics = () => {
  return axios.get(`/api/articleTopic/get-all-topics`, getAuthHeader());
};

// Thêm chủ đề
const createArticleTopicService = (data) => {
  return axios.post(`/api/articleTopic/create-topic`, data, getAuthHeader());
};

// Cập nhật chủ đề
const updateArticleTopicService = (id, data) => {
  return axios.put(
    `/api/articleTopic/update-topic/${id}`,
    data,
    getAuthHeader()
  );
};

// Xóa chủ đề
const deleteArticleTopicService = (id) => {
  return axios.put(
    `/api/articleTopic/delete-topic/${id}`,
    getAuthHeader()
  );
};

export {
  fetchAllArticleTopics,
  createArticleTopicService,
  updateArticleTopicService,
  deleteArticleTopicService,
};
