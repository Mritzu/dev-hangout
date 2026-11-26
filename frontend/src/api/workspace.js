import axios from "axios";
import useAuthStore from "../store/authStore";

const API_BASE_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const workspaceApi = axios.create({
    baseURL: `${API_BASE_URL.replace(/\/+$/, "")}/teams`,
    headers: {
        "Content-Type": "application/json"
    }
});

workspaceApi.interceptors.request.use(
    (config) => {
        const authState = useAuthStore.getState();

        const token =
            authState?.token ||
            authState?.accessToken ||
            localStorage.getItem("token") ||
            localStorage.getItem("accessToken");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export const getTeamById = async (teamId) => {
    const response = await workspaceApi.get(`/${teamId}`);
    return response.data;
};

export const updateTeam = async (teamId, data) => {
    const response = await workspaceApi.put(`/${teamId}`, data);
    return response.data;
};

export const deleteTeam = async (teamId) => {
    const response = await workspaceApi.delete(`/${teamId}`);
    return response.data;
};