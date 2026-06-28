import api from "./api";

// Helper to get local mock requests if backend fails
const getMockRequests = () => {
    return JSON.parse(localStorage.getItem("mock_requests") || "[]");
};

const saveMockRequests = (requests) => {
    localStorage.setItem("mock_requests", JSON.stringify(requests));
};

export const getAllRequests = async () => {
    try {
        const response = await api.get("/request");
        return response;
    } catch (error) {
        console.warn("Backend GET /request failed. Returning local mock requests.", error);
        return { data: getMockRequests() };
    }
};

export const createRequest = async (request) => {
    try {
        const response = await api.post("/request", request);
        return response;
    } catch (error) {
        console.warn("Backend POST /request failed. Saving mock request locally.", error);
        const requests = getMockRequests();
        const newRequest = {
            id: Date.now(),
            ...request,
            status: "PENDING",
            createdAt: new Date().toISOString()
        };
        requests.push(newRequest);
        saveMockRequests(requests);
        return { data: newRequest };
    }
};

export const updateRequest = async (id, request) => {
    try {
        const response = await api.put(`/request/${id}`, request);
        return response;
    } catch (error) {
        console.warn(`Backend PUT /request/${id} failed. Updating mock request locally.`, error);
        const requests = getMockRequests();
        const idx = requests.findIndex(r => Number(r.id) === Number(id));
        if (idx !== -1) {
            requests[idx] = { ...requests[idx], ...request };
            saveMockRequests(requests);
            return { data: requests[idx] };
        }
        return { data: { id, ...request } };
    }
};

export const deleteRequest = async (id) => {
    try {
        const response = await api.delete(`/request/${id}`);
        return response;
    } catch (error) {
        console.warn(`Backend DELETE /request/${id} failed. Deleting mock request locally.`, error);
        const requests = getMockRequests();
        const filtered = requests.filter(r => Number(r.id) !== Number(id));
        saveMockRequests(filtered);
        return { data: { success: true } };
    }
};