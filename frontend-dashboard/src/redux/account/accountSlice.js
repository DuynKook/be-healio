import { createSlice } from "@reduxjs/toolkit";

// Khởi tạo state từ localStorage
const role = JSON.parse(localStorage.getItem("user"))?.role || "GUEST";

const initialState = {
  isUserAuthenticated: !!localStorage.getItem(`access_token_${role}`),
  isLoading: true,
  user: JSON.parse(localStorage.getItem(`user_${role}`)) || {},
  access_token: localStorage.getItem(`access_token_${role}`) || null,
};

export const accountSlice = createSlice({
  name: "account",
  initialState,
  reducers: {
    doLoginAction: (state, action) => {
      const { user, token } = action.payload;
      const role = user?.role?.toUpperCase() || "GUEST";

      state.isUserAuthenticated = true;
      state.isLoading = false;
      state.user = user;
      state.access_token = token;

      localStorage.setItem(`user_${role}`, JSON.stringify(user));
      localStorage.setItem(`access_token_${role}`, token);
    },

    doLogoutAction: (state) => {
      const role = state.user?.role?.toUpperCase() || "GUEST";
      localStorage.removeItem(`user_${role}`);
      localStorage.removeItem(`access_token_${role}`);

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
      state.user = {
        ...state.user,
        ...action.payload,
      };
      const role = state.user?.role?.toUpperCase();
      localStorage.setItem(`user_${role}`, JSON.stringify(state.user));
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
