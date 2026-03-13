import axios from "axios";
import { URL_JOB_SERVER } from "./src/constants/baseUrl";

const axiosInstanceJobServer = axios.create({
  baseURL: URL_JOB_SERVER,
});

axiosInstanceJobServer.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("user");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstanceJobServer.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("user");
      window.location.replace("/login");
    }
    return Promise.reject(error);
  }
);

export default axiosInstanceJobServer;
