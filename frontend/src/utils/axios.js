import axios from "axios";
const baseURL = "http://127.0.0.1:8000/api";
const axiosInstance = axios.create({
  baseURL,
});
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem("refreshToken");
        const res = await axios.post(
          `http://127.0.0.1:8000/api/user/token/refresh/`,
          { refresh: refreshToken }
        );
        const newAccessToken = res.data.access;
        localStorage.setItem("accessToken", newAccessToken);
        window.dispatchEvent(new Event("accessTokenUpdated"));
        originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
