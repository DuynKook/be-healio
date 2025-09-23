import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Tạo hoặc lấy conversation
const createConversation = (senderId, receiverId) => {
  return axios.post(
    `/api/chatbox/conversation`,
    { senderId, receiverId },
    getAuthHeader()
  );
};

// Lấy messages theo conversationId
const fetchMessages = (conversationId) => {
  return axios.get(`/api/chatbox/messages/${conversationId}`, getAuthHeader());
};

// Lưu message
const saveMessage = (message) => {
  return axios.post(`/api/chatbox/message`, message, getAuthHeader());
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

const getChatList = () => {
  const URL_BACKEND = `/api/chatbox/chat-list`;
  return axios.get(URL_BACKEND, getAuthHeader());
};

export {
  createConversation,
  saveMessage,
  fetchMessages,
  uploadFile,
  getChatList,
};
