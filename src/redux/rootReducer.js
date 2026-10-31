import { combineReducers } from "@reduxjs/toolkit";

import riderAuthReducer from "./slices/riderAuthSlice";
import riderOrderReducer from "./slices/riderOrderSlice";

const rootReducer = combineReducers({
  riderAuth: riderAuthReducer,
  riderOrder: riderOrderReducer,
});

export default rootReducer;
