import api from "./api";

export const register=(user)=>{

    return api.post("/auth/register",user);

}

export const login=(user)=>{

    return api.post("/auth/login",user);

}

export const verifyRegisterOtp = (email, otp) => {
    return api.post("/auth/verify-register-otp", { email, otp });
};

export const verifyLoginOtp = (email, otp) => {
    return api.post("/auth/verify-login-otp", { email, otp });
};

export const resendOtp = (email) => {
    return api.post(`/auth/resend-otp?email=${encodeURIComponent(email)}`);
};