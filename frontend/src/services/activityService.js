import api from "./api";

export const getActivities = async () => {
    const response = await api.get("/activities");
    return response.data;
};

export const getActivityById = async (id) => {
    const response = await api.get(`/activities/${id}`);
    return response.data;
};

export const createActivity = async (activityData) => {
    const response = await api.post("/activities", activityData);
    return response.data;
};

export const updateActivity = async (id, activityData) => {
    const response = await api.put(`/activities/${id}`, activityData);
    return response.data;
};

export const deleteActivity = async (id) => {
    const response = await api.delete(`/activities/${id}`);
    return response.data;
};