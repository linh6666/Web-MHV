import axios, { AxiosError } from "axios";
import { BASE_API_FASTAPI } from "../config";
import { disconnectSocket } from "../services/socket";

const handleAuthLogout = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    try {
      disconnectSocket();
    } catch (e) {
      console.error("Error disconnecting socket:", e);
    }
    if (window.location.pathname !== "/" && window.location.pathname !== "/dang-nhap") {
      window.location.href = "/dang-nhap";
    }
  }
};

/** Máy chủ trả 401 khi thiếu token, 403 "Could not validate credentials" khi token
    sai hoặc hết hạn. Các lỗi 403 khác là thiếu quyền, không được đăng xuất */
const isSessionInvalid = (error: AxiosError<{ detail?: unknown }>) => {
  const status = error.response?.status;
  return (
    status === 401 ||
    (status === 403 && error.response?.data?.detail === "Could not validate credentials")
  );
};

const createApiInstance = (baseURL: string) => {
  const api = axios.create({
    baseURL,
    headers: {
      "Content-Type": "application/json;charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    },
  });

  // Thêm interceptor request để tự động gắn token Authorization
  api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("access_token");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Interceptor response: phiên đăng nhập không còn hợp lệ thì xoá token, về trang đăng nhập
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      // warn thay vì error để Next.js dev không bật bảng lỗi che màn hình
      console.warn("API request failed:", error);

      if (isSessionInvalid(error)) {
        // Vừa đăng nhập lại trong lúc đợi thì không xoá phiên mới
        const sent = error.config?.headers?.Authorization;
        const token = localStorage.getItem("access_token");
        if (!token || !sent || sent === `Bearer ${token}`) handleAuthLogout();
      }

      return Promise.reject(error);
    }
  );

  return api;
};

const api = createApiInstance(BASE_API_FASTAPI || "");


export { api };