import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import allocationReducer from "./allocationSlice";
import teamReducer from "./teamSlice";

// A function, not a shared constant, so each server request gets its own store.
export function makeStore() {
  return configureStore({
    reducer: { team: teamReducer, allocation: allocationReducer },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;

// The normal hooks, with our store's types built in.
export const useAppDispatch = useDispatch.withTypes<AppStore["dispatch"]>();
export const useAppSelector = useSelector.withTypes<RootState>();
