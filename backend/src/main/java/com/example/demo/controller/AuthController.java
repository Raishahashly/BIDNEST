package com.example.demo.controller;

import com.example.demo.component.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.example.demo.service.UserService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    @PostMapping("/register")
    public User register(@RequestBody User user) {
        System.out.println("ID before save = " + user.getId());
        return userService.register(user);
    }

    @PostMapping("/login")
    public User login(@RequestBody User user) {
        return userService.login(
                user.getEmail(),
                user.getPassword()
        );
    }

    @PostMapping("/verify-register-otp")
    public User verifyRegisterOtp(@RequestBody OtpRequest request) {
        return userService.verifyRegisterOtp(request.getEmail(), request.getOtp());
    }

    @PostMapping("/verify-login-otp")
    public User verifyLoginOtp(@RequestBody OtpRequest request) {
        return userService.verifyLoginOtp(request.getEmail(), request.getOtp());
    }

    @PostMapping("/resend-otp")
    public void resendOtp(@RequestParam String email) {
        userService.resendOtp(email);
    }

    // Helper class for parsing OTP requests
    public static class OtpRequest {
        private String email;
        private String otp;

        public OtpRequest() {}

        public OtpRequest(String email, String otp) {
            this.email = email;
            this.otp = otp;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getOtp() {
            return otp;
        }

        public void setOtp(String otp) {
            this.otp = otp;
        }
    }
}
