import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "/api",
    headers: {
        "Content-Type": "application/json",
    },
});

export const getEmployees = async (params = {}) => {
    const response = await api.get("/employees", { params });
    return response.data;
};

export const getEmployeeById = async (id) => {
    const response = await api.get(`/employees/${id}`);
    return response.data;
};

export const createEmployee = async (payload) => {
    const response = await api.post("/employees", payload);
    return response.data;
};

export const updateEmployee = async (id, payload) => {
    const response = await api.put(`/employees/${id}`, payload);
    return response.data;
};

export const updateEmployeeStatus = async (id, status) => {
    const response = await api.patch(`/employees/${id}/status`, { status });
    return response.data;
};

export const deleteEmployee = async (id) => {
    const response = await api.delete(`/employees/${id}`);
    return response.data;
};

export default api;
