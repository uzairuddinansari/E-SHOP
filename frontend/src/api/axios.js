import axios from "axios";
import { toast } from "react-hot-toast";

const api = axios.create({
    baseURL: import.meta.env?.VITE_API_URL || (typeof process !== "undefined" ? process.env?.VITE_API_URL : "") || "http://localhost:3000",
    withCredentials: true,
});

api.interceptors.response.use(
    (res) => res,
    (err) => {
        const msg =
            err.response?.data?.message ||
            err.response?.data?.massage ||
            (typeof err.response?.data === "string" ? err.response?.data : null) ||
            err.message ||
            "Server Issue";

        if (!err.config?.skipToast) {
            toast.error(msg);
        }

        return Promise.reject(err);
    }
);

export default api;
export { api };
