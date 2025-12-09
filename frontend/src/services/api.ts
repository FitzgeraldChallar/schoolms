// src/services/api.ts
import axios, { AxiosInstance } from "axios";

const baseURL = "http://schoolms-backend:8000/api";

const api: AxiosInstance = axios.create({
    baseURL,
    headers: { "Content-Type": "application/json" },
});

//
// ✅ Automatically attach token from localStorage to every request
//
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("access");
        console.log("🧩 Sending token:", token ? "✅ Yes" : "❌ No");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        } else {
            delete config.headers.Authorization;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

//
// ✅ Helper to manually attach or clear token (used by AuthContext on login/logout) 
//
export function attachToken(accessToken: string | null) {
    if (accessToken) {
        api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
    } else { 
        delete api.defaults.headers.common["Authorization"];
    }
}

//
// ✅ Automatic token refresh on 401 Unauthorized
//
let isRefreshing = false;
let refreshQueue: Array<(token: string | null) => void> = [];

export function setupInterceptors(getRefreshTokenAndRefreshFn: () => Promise<string | null>) {
    api.interceptors.response.use(
        (r) => r,
        async (error) => {
            const originalRequest = error.config;
            if (error.response?.status === 401 && !originalRequest._retry) {
                originalRequest._retry = true;

                if (isRefreshing) {
                    return new Promise((resolve, reject) => {
                        refreshQueue.push((token) => {
                            if (token) {
                                originalRequest.headers["Authorization"] = `Bearer ${token}`;
                                resolve(api(originalRequest));
                            } else {
                                reject(error);
                            }
                        });
                    });
                }

                isRefreshing = true;
                try {
                    const newAccess = await getRefreshTokenAndRefreshFn();
                    isRefreshing = false;
                    refreshQueue.forEach((cb) => cb(newAccess));
                    refreshQueue = [];
                    if (newAccess) {
                        originalRequest.headers["Authorization"] = `Bearer ${newAccess}`;
                        return api(originalRequest);
                    }
                } catch (e) {
                    isRefreshing = false;
                    refreshQueue.forEach((cb) => cb(null));
                    refreshQueue = [];
                    throw error;
                }
            }
            throw error;
        }
    );
}

//
// ✅ CRUD API HELPERS for Students (can extend later for Attendance, Grades, etc.)
//
export const getStudents = async () => {
    const res = await api.get("/students/");
    return res.data;
};

export const createStudent = async (data: any) => {
    const res = await api.post("/students/", data);
    return res.data;
};

export const updateStudent = async (id: number, data: any) => {
    const res = await api.put(`/students/${id}/`, data);
    return res.data;
};

export const deleteStudent = async (id: number) => {
    await api.delete(`/students/${id}/`);
};

//
// ✅ Export default configured Axios instance
//
export default api;
