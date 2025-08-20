import { createSlice } from "@reduxjs/toolkit";

// Khởi tạo state từ localStorage
const initialState = {
  isUserAuthenticated: !!localStorage.getItem("access_token"),
  isLoading: true,
  user: JSON.parse(localStorage.getItem("user")) || {},
  access_token: localStorage.getItem("access_token") || null,
};

export const accountSlice = createSlice({
  name: "account",
  initialState,
  reducers: {
    doLoginAction: (state, action) => {
      const { user, token } = action.payload;

      state.isUserAuthenticated = true;
      state.isLoading = false;
      state.user = user;
      state.access_token = token;

      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("access_token", token);
    },

    doLogoutAction: (state) => {
      localStorage.removeItem("user");
      localStorage.removeItem("access_token");

      state.isUserAuthenticated = false;
      state.isLoading = false;
      state.user = {};
      state.access_token = null;
    },

    doGetAccountAction: (state, action) => {
      state.isUserAuthenticated = true;
      state.isLoading = false;
      state.user = action.payload.user;
    },

    doUpdateAccountAction: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem("user", JSON.stringify(state.user));
    },
  },
});

export const {
  doLoginAction,
  doGetAccountAction,
  doLogoutAction,
  doUpdateAccountAction,
} = accountSlice.actions;

export default accountSlice.reducer;
