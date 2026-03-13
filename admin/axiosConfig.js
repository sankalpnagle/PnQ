import axios from "axios";
import { url_local, url_mongo } from "./src/constants/baseUrl";

const axiosInstance = axios.create({
  baseURL: url_mongo,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("user");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("user");

      window.location.replace("/login");
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
