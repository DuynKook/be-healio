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
  const res = await axios.get(
    `/api/chatbox/messages/${userId1}/${userId2}`,
    getAuthHeader()
  );
  return res.data;
};

//Lấy thông danh sách người dùng chat
const getChatList = (user) => {
  const URL_BACKEND = `/api/chatbox/chat-list`;
  return axios.post(URL_BACKEND, user, getAuthHeader());
};

export { getUserById, saveMessage, fetchMessages, uploadFile, getChatList };
