// import axios from "axios";

// const asioxInstance = axios.create({
//   baseURL: import.meta.env.VITE_API_URL,
// });

// asioxInstance.interceptors.request.use(config => {
//   const token = localStorage.getItem("token");
//   if (token) config.headers.Authorization = `Bearer ${token}`;
//   return config;
// });

// export default asioxInstance;


// src/Config/axios.js
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "http://localhost:3000",
  withCredentials: true, // useful if you use httpOnly cookies
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); // fallback if you still use localStorage
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;
