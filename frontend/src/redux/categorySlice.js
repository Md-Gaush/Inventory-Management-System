import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    categories: [],
  };

  const categorySlice = createSlice({
    name :"categories",
    initialState,
    reducers:{
        setCategories:(state,action) =>{
            state.categories = action.payload
        },
        removeCategory: (state, action) => {
          state.categories = state.categories.filter(
            (c) => c._id !== action.payload
          );
        },
    }
  })

  export const {setCategories,removeCategory} = categorySlice.actions
  export default categorySlice.reducer