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

const updateArticlePublishStatus = (id, action, rejectedReason) => {
  return axios.patch(
    `/api/article/update-status-article/${id}`,
    { action, rejectedReason },
    getAuthHeader()
  );
};

const getArticlesByAuthor = async (authorId) => {
  const res = await axios.get(`/api/article/get-article/${authorId}`, getAuthHeader());
  return res.data;
};

//Tạo bài viết nháp
const createArticleDraft = async (data) => {
  const res = await axios.post(`/api/article/create-article-draft`, data,
    getAuthHeader());
  return res.data;
};

//Cập nhật bài viết nháp
const updateArticleDraft = async (id, data) => {
  const res = await axios.put(`/api/article/update-article-draft/${id}`, data, getAuthHeader());
  return res.data;
};

//Gửi duyệt bài viết nháp
const submitArticleDraft = async (id) => {
  const res = await axios.post(`/api/article/update-status-article-draft/${id}`, null, getAuthHeader());
  return res.data;
};

export {
  fetchAllBaiViet,
  createBaiViet,
  updateBaiViet,
  updateArticlePublishStatus,
  getArticlesByAuthor,
  createArticleDraft,
  updateArticleDraft,
  submitArticleDraft,
};
