import { combineReducers, configureStore } from "@reduxjs/toolkit";
import authReducer from "./isAuthSlice";
import categorySlice from "./categorySlice";
import productsSlice from "./productsSlice";
import filteredSlice from "./filteredSlice";
import variantSlice from "./variantSlice";

import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";

import storage from "./storage.js"; 


const persistConfig = {
  key: 'root',
  version: 1,
  storage,
  whitelist: ["auth"], 
}
const rootReducer = combineReducers({
  auth:authReducer,
  categories:categorySlice,
  products:productsSlice,
  filter:filteredSlice,
  variant:variantSlice,
})

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);