import api from "./api";

export const getProviders = () => {

    return api.get("/user/providers");

};