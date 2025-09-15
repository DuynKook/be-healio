import axios from "utils/axios-customize";
const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

//Lưu tin nhắn vào database
const saveMessage = (message) => {
  const URL_BACKEND = `/api/chatbox/save-message`;
  return axios.post(URL_BACKEND, message, getAuthHeader());
};

//Lấy tin nhắn từ database
const fetchMessages = async (userId1, userId2) => {
  return axios.get(
    `/api/chatbox/messages/${userId1}/${userId2}`,
    getAuthHeader()
  );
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

//Lấy thông danh sách người dùng chat
const getChatList = () => {
  const URL_BACKEND = `/api/chatbox/chat-list`;
  return axios.get(URL_BACKEND, getAuthHeader());
};

export { saveMessage, fetchMessages, uploadFile, getChatList };
