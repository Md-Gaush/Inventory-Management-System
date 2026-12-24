import { createSlice } from "@reduxjs/toolkit";

const variantSlice = createSlice({
  name: "variant",
  initialState: {
   variant : []
  },

  reducers: {
   setVariant:(state,action)=>{
    state.variant = action.payload
   },
  },
});

export const {setVariant} = variantSlice.actions;

export default variantSlice.reducer;