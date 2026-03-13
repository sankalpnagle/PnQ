import axios from "axios";
import { URL_REPORT_AUTOMATION } from "./src/constants/baseUrl";

const axiosReportAutomation = axios.create({
    baseURL: URL_REPORT_AUTOMATION,
});

axiosReportAutomation.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("user");
        if (token) {
            config.headers["Authorization"] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

axiosReportAutomation.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem("user");
            window.location.replace("/login");
        }
        return Promise.reject(error);
    }
);

export default axiosReportAutomation;
