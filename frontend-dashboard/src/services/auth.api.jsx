import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};
// Đăng nhập
const loginUser = (username, password) => {
  const URL = "/api/auth/login";
  return axios.post(URL, { username, password });
};

// Đăng xuất
const logoutUser = () => {
  const token = localStorage.getItem("access_token");
  return axios.post(
    "/api/auth/logout",
    {},
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      },
    }
  );
};


export {
  loginUser,
  logoutUser,
};
