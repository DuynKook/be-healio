import { createSlice } from '@reduxjs/toolkit';

const globalSlice = createSlice({
  name: 'global',
  initialState: {
    reloadPatientInfo: 0,
  },
  reducers: {
    triggerReloadPatientInfo: (state) => {
      state.reloadPatientInfo += 1;
    },
  },
});

export const {
  triggerReloadPatientInfo,
} = globalSlice.actions;

export default globalSlice.reducer;
