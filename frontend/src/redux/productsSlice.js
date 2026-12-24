import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    products: [],
  };

  const categorySlice = createSlice({
    name :"products",
    initialState,
    reducers:{
        setProducts:(state,action) =>{
            state.products = action.payload
        },
        removeProduct: (state, action) => {
            state.products = state.products.filter(
              (p) => p._id !== action.payload
            );
          },
          updateProductStock: (state, action) => {
            const { productId, remainingStock } = action.payload;
            const product = state.products.find(p => p._id === productId);
            if (product) {
              product.stock = remainingStock; 
            }
          },
    }
  })

  export const {setProducts,removeProduct,updateProductStock} = categorySlice.actions
  export default categorySlice.reducer