import axios from "utils/axios-customize";


//Lưu tin nhắn vào database
const saveMessage = (message) => {
  const URL_BACKEND = `/api/chatbox/save-message`;
  return axios.post(URL_BACKEND, message);
};

//Lấy tin nhắn từ database
const fetchMessages = async (doctorId, patientId) => {
  return axios.get(`/api/chatbox/messages/${doctorId}/${patientId}`);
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
  return axios.post(URL_BACKEND, user); // truyền user object qua body
};

export { saveMessage, fetchMessages, uploadFile, getChatList };
