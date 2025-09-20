import { useContext } from "react";

import { DataContext } from "./data-context";

// data-context.js
export const globalData = {
  username: '',
  notifications: [], // Add notifications array
};

export const dataReducer = (state, action) => {
  switch (action.type) {
    case 'VERIFY_OTP':
      return { ...state, username: action.payload };
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [...state.notifications, action.payload],
      };
    case 'CLEAR_NOTIFICATIONS':
      return { ...state, notifications: [] };
    case 'RESET':
      return globalData;
    default:
      return state;
  }
};
export const useData = () => useContext(DataContext);
