import axios from "axios";

const riderAxios = axios.create({
  baseURL: "import.meta.env.VITE_API_URL",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach rider token automatically
riderAxios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("riderToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

const riderAuthApi = {
  sendOtp: async (phone) => {
    const response = await riderAxios.post("/rider/auth/send-otp", { phone });

    return response.data;
  },

  verifyOtp: async (phone, otp) => {
    const response = await riderAxios.post("/rider/auth/verify-otp", {
      phone,
      otp,
    });

    return response.data;
  },

  getProfile: async () => {
    const response = await riderAxios.get("/rider/auth/profile");

    return response.data;
  },
};

export default riderAuthApi;
