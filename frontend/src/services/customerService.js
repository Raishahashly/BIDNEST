import api from "./api";

export const getRequests = () => {

    return api.get("/request");

};

export const deleteRequest = (id) => {

    return api.delete(`/request/${id}`);

};