import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import riderAuthApi from "../../api/riderAuthApi";

// =====================================================
// HELPERS
// =====================================================

const getStoredRider = () => {
  try {
    const rider = localStorage.getItem("rider");

    return rider ? JSON.parse(rider) : null;
  } catch (error) {
    localStorage.removeItem("rider");
    return null;
  }
};

// =====================================================
// SEND OTP
// =====================================================

export const sendRiderOtp = createAsyncThunk(
  "riderAuth/sendOtp",
  async (phone, { rejectWithValue }) => {
    try {
      const data = await riderAuthApi.sendOtp(phone);

      if (!data?.success) {
        return rejectWithValue(data?.message || "Failed to send OTP");
      }

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to send OTP",
      );
    }
  },
);

// =====================================================
// VERIFY OTP
// =====================================================

export const verifyRiderOtp = createAsyncThunk(
  "riderAuth/verifyOtp",
  async ({ phone, otp }, { rejectWithValue }) => {
    try {
      const data = await riderAuthApi.verifyOtp(phone, otp);

      if (!data?.success || !data?.token || !data?.rider) {
        return rejectWithValue(data?.message || "Invalid rider login response");
      }

      localStorage.setItem("riderToken", data.token);

      localStorage.setItem("rider", JSON.stringify(data.rider));

      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Invalid OTP");
    }
  },
);

// =====================================================
// GET PROFILE
// =====================================================

export const fetchRiderProfile = createAsyncThunk(
  "riderAuth/profile",
  async (_, { rejectWithValue }) => {
    try {
      const data = await riderAuthApi.getProfile();

      if (!data?.success) {
        return rejectWithValue(data?.message || "Failed to load profile");
      }

      localStorage.setItem("rider", JSON.stringify(data.rider));

      return data;
    } catch (error) {
      localStorage.removeItem("riderToken");
      localStorage.removeItem("rider");

      return rejectWithValue(
        error.response?.data?.message || "Session expired",
      );
    }
  },
);

// =====================================================
// INITIAL STATE
// =====================================================

const storedToken = localStorage.getItem("riderToken");

const initialState = {
  rider: getStoredRider(),

  token: storedToken || null,

  isAuthenticated: Boolean(storedToken),

  sendingOtp: false,
  verifyingOtp: false,
  loadingProfile: false,

  otpSent: false,

  error: null,
};

// =====================================================
// SLICE
// =====================================================

const riderAuthSlice = createSlice({
  name: "riderAuth",

  initialState,

  reducers: {
    clearRiderAuthError: (state) => {
      state.error = null;
    },

    resetOtp: (state) => {
      state.otpSent = false;
      state.error = null;
    },

    logoutRider: (state) => {
      state.rider = null;
      state.token = null;
      state.isAuthenticated = false;
      state.otpSent = false;
      state.error = null;

      localStorage.removeItem("riderToken");
      localStorage.removeItem("rider");
    },
  },

  extraReducers: (builder) => {
    builder

      // =================================================
      // SEND OTP
      // =================================================

      .addCase(sendRiderOtp.pending, (state) => {
        state.sendingOtp = true;
        state.error = null;
      })

      .addCase(sendRiderOtp.fulfilled, (state) => {
        state.sendingOtp = false;
        state.otpSent = true;
      })

      .addCase(sendRiderOtp.rejected, (state, action) => {
        state.sendingOtp = false;
        state.error = action.payload || "Failed to send OTP";
      })

      // =================================================
      // VERIFY OTP
      // =================================================

      .addCase(verifyRiderOtp.pending, (state) => {
        state.verifyingOtp = true;
        state.error = null;
      })

      .addCase(verifyRiderOtp.fulfilled, (state, action) => {
        state.verifyingOtp = false;

        state.rider = action.payload.rider;

        state.token = action.payload.token;

        state.isAuthenticated = true;

        state.otpSent = false;

        state.error = null;
      })

      .addCase(verifyRiderOtp.rejected, (state, action) => {
        state.verifyingOtp = false;

        state.error = action.payload || "Invalid OTP";
      })

      // =================================================
      // PROFILE
      // =================================================

      .addCase(fetchRiderProfile.pending, (state) => {
        state.loadingProfile = true;
      })

      .addCase(fetchRiderProfile.fulfilled, (state, action) => {
        state.loadingProfile = false;

        state.rider = action.payload.rider;

        state.isAuthenticated = true;

        state.error = null;
      })

      .addCase(fetchRiderProfile.rejected, (state, action) => {
        state.loadingProfile = false;

        state.rider = null;
        state.token = null;

        state.isAuthenticated = false;

        state.error = action.payload || "Session expired";
      });
  },
});

export const { clearRiderAuthError, resetOtp, logoutRider } =
  riderAuthSlice.actions;

export default riderAuthSlice.reducer;
