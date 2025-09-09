import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};
// lấy bác sĩ thông qua id
const getUserById = (id) => {
  return axios.get(`/api/user/view-user/${id}`, getAuthHeader());
};

//Lưu tin nhắn vào database
const saveMessage = (message) => {
  const URL_BACKEND = `/api/chatbox/save-message`;
  return axios.post(URL_BACKEND, message, getAuthHeader());
};

//Lấy tin nhắn từ database
const fetchMessages = async (doctorId, patientId) => {
  const res = await axios.get(
    `/api/chatbox/messages/${doctorId}/${patientId}`,
    getAuthHeader()
  );
  return res.data;
};
const uploadFile = (file) => {
  const formData = new FormData();
  formData.append("image", file);

  return axios.post("/api/upload-file/single", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
};

const getChatList = (user) => {
  const URL_BACKEND = `/api/chatbox/chat-list`;
  return axios.post(URL_BACKEND, user, getAuthHeader()); // truyền user object qua body
};

export { getUserById, saveMessage, fetchMessages, uploadFile, getChatList };
