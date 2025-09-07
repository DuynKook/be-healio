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

const callUploadImg = (file) => {
  const formData = new FormData();
  formData.append("image", file);

  return axios.post("/api/upload-file/single", formData, 
    {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${localStorage.getItem("access_token")}`, 
    },
  });
};


//fetch user
const fetchAllUser = async () => {
  return axios.get(`/api/admin/get-all-user`, getAuthHeader());
};

const createBaiViet = (data) => {
  return axios.post("/api/admin/create-article", data, getAuthHeader());
};

const updateBaiViet = (_id, data) => {
  return axios.put(`/api/admin/update-article/${_id}`, data, getAuthHeader());
};

const fetchAllBaiViet = async () => {
  return axios.get(`/api/admin/get-all-articles`, getAuthHeader());
};

const updateArticlePublishStatus = (id, isPublished) => {
  return axios.put(`/api/admin/update-trang-thai-xuat-ban}/${id}/publish-status`, { isPublished }, getAuthHeader());
};
const createUserByAdmin = async (userData) => {
  return axios.post("/api/admin/create-user", userData, getAuthHeader());
};

const updateUserByAdmin = (id, data) => {
  return axios.put(`/api/admin/update-user/${id}`, data, getAuthHeader());
};


const deleteUser = async (id) => {
  return await axios.delete(`/api/admin/update-trang-thai-nhan-su/${id}`, getAuthHeader());
};

const searchUser = async (keyword) => {
  return axios.get(
    `/api/admin/search-user?keyword=${encodeURIComponent(keyword)}`,
    getAuthHeader()
  );
};


const fetchAllArticleTopics = () => {
  return axios.get(`/api/admin/get-all-chu-de-bai-viet`, getAuthHeader());
};

// Thêm chủ đề
const createArticleTopicService = (data) => {
  return axios.post(`/api/admin/them-chu-de-bai-viet`, data, getAuthHeader());
};

// Cập nhật chủ đề
const updateArticleTopicService = (id, data) => {
  return axios.put(`/api/admin/cap-nhat-chu-de-bai-viet/${id}`, data, getAuthHeader());
};

// Xóa chủ đề
const deleteArticleTopicService = (id) => {
  return axios.put(`/api/admin/cap-nhat-trang-thai-chu-de/${id}`, getAuthHeader());
};

const fetchAllRole = async () => {
  return axios.get(`/api/admin/get-all-roles`, getAuthHeader());
};

const createRoles = (data) => {
  return axios.post("/api/admin/create-role", data, getAuthHeader());
};

const updateRoles = (_id, data) => {
  return axios.put(`/api/admin/update-role/${_id}`, data, getAuthHeader());
};

const deleteRoles = (id) => {
  return axios.delete(`/api/admin/delete-role/${id}`, getAuthHeader());
};

export {
  getAuthHeader,
  searchUser,
  callUploadImg,
  fetchAllUser,
  createUserByAdmin,
  updateUserByAdmin,
  deleteUser,
  fetchAllRole,
  createRoles,
  updateRoles, 
  deleteRoles,
  fetchAllBaiViet,
  createBaiViet,
  updateBaiViet,
  updateArticlePublishStatus,  
  fetchAllArticleTopics,
  createArticleTopicService,
  updateArticleTopicService,
  deleteArticleTopicService,
};
