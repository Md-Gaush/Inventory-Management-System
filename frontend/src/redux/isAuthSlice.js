import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  isAuthReady: false, // 🔥 NEW
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthReady = true; // 🔥 auth ready
    },
    logout: (state) => {
      state.user = null;
      state.isAuthReady = false;
    },
  },
});

export const { setUser, logout } = authSlice.actions;
export default authSlice.reducer;