import axios from "utils/axios-customize"


const createUser = ({ fullName, username, password, email, phone, address, dateOfBirth}) => {
  return axios.post("/api/user/patient-register", {
    fullname: fullName,
    username,
    password,
    email,
    phone,
    address,
    dateOfBirth
  });
};

// Đăng nhập
const loginUser = (username, password) => {
  const URL = "/api/user/auth/login";
  return axios.post(URL, { username, password });
};

// Đăng xuất
const logoutUser = () => {
  const token = localStorage.getItem("access_token");
  return axios.post(
    "/api/user/auth/logout",
    {},
    {
       headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      },
    }
  );
};


const googleLogin = async (token) => {
  return await axios.post("/api/user/google-login", {token});
};

export {
  loginUser,
  logoutUser,
  createUser,
  googleLogin,
};

