import axios from "axios";

const riderAxios = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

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

riderAxios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("riderToken");
      localStorage.removeItem("riderUser");

      if (window.location.pathname !== "/rider/login") {
        window.location.href = "/rider/login";
      }
    }

    return Promise.reject(error);
  },
);

export default riderAxios;
