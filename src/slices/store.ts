import { configureStore } from "@reduxjs/toolkit";
import modalReducer from "./modelSlice";
import authReducer from "./authSlice";

export const store = configureStore({
  reducer: {
    modals: modalReducer,
    auth: authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;