import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    filteredSales: [],
    isFilterApplied: false
  };
  
  const filterSlice = createSlice({
    name: "filter",
    initialState,
    reducers: {
      setFilterSales: (state, action) => {
        state.filteredSales = action.payload;
        state.isFilterApplied = true;
      },
      clearFilterSales: (state) => {
        state.filteredSales = [];
        state.isFilterApplied = false;
      }
    }
  });
  
  export const { setFilterSales, clearFilterSales } = filterSlice.actions;
  export default filterSlice.reducer;