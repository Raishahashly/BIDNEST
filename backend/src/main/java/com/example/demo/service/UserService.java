package com.example.demo.service;

import com.example.demo.component.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import com.example.demo.repository.UserRepository;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    public User register(User user) {
        System.out.println("========== REGISTER ==========");
        System.out.println("Email = " + user.getEmail());
        System.out.println("Role = " + user.getRole());

        User existingUser = userRepository.findByEmail(user.getEmail());
        if (existingUser != null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already exists"
            );
        }

        user.setCreatedAt(LocalDateTime.now());
        user.setEmailVerified(false); // New registrations start unverified

        if (user.getVerified() == null) {
            user.setVerified(false); // Admin verification flag
        }

        if (user.getProfileImage() == null) {
            user.setProfileImage("");
        }

        // Generate Registration OTP
        String otp = String.format("%06d", new Random().nextInt(999999));
        user.setEmailOtpCode(otp);
        user.setEmailOtpExpiry(LocalDateTime.now().plusMinutes(10));

        System.out.println("Saving user & sending OTP...");
        User savedUser = userRepository.save(user);

        // Send Email
        emailService.sendOtpEmail(user.getEmail(), otp);

        return savedUser;
    }

    public User login(String email, String password) {
        User user = userRepository.findByEmail(email);

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "User Not Found"
            );
        }

        if (!user.getPassword().equals(password)) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Wrong Password"
            );
        }

        // Generate and Send Login OTP
        String otp = String.format("%06d", new Random().nextInt(999999));
        user.setEmailOtpCode(otp);
        user.setEmailOtpExpiry(LocalDateTime.now().plusMinutes(10));
        userRepository.save(user);

        // Send OTP
        emailService.sendOtpEmail(user.getEmail(), otp);

        // Check if registration was ever verified
        if (user.getEmailVerified() == null || !user.getEmailVerified()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "VERIFICATION_REQUIRED"
            );
        }

        // If email is verified, we still throw OTP_SENT for 2FA login verification
        throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "OTP_SENT"
        );
    }

    public User verifyRegisterOtp(String email, String otp) {
        User user = userRepository.findByEmail(email);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        if (user.getEmailOtpCode() == null || !user.getEmailOtpCode().equals(otp)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid OTP code");
        }
        if (user.getEmailOtpExpiry() == null || user.getEmailOtpExpiry().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP code has expired");
        }

        user.setEmailVerified(true);
        user.setEmailOtpCode(null);
        user.setEmailOtpExpiry(null);
        return userRepository.save(user);
    }

    public User verifyLoginOtp(String email, String otp) {
        User user = userRepository.findByEmail(email);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        if (user.getEmailOtpCode() == null || !user.getEmailOtpCode().equals(otp)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid OTP code");
        }
        if (user.getEmailOtpExpiry() == null || user.getEmailOtpExpiry().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP code has expired");
        }

        // Login OTP successfully verified, user is authenticated
        user.setEmailOtpCode(null);
        user.setEmailOtpExpiry(null);
        return userRepository.save(user);
    }

    public void resendOtp(String email) {
        User user = userRepository.findByEmail(email);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        String otp = String.format("%06d", new Random().nextInt(999999));
        user.setEmailOtpCode(otp);
        user.setEmailOtpExpiry(LocalDateTime.now().plusMinutes(10));
        userRepository.save(user);
        emailService.sendOtpEmail(user.getEmail(), otp);
    }

    public User getUser(Integer id) {
        return userRepository.findById(id).orElse(null);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<User> getProviders() {
        return userRepository.findByRole(User.Role.PROVIDER);
    }

    public User updateUser(Integer id, User user) {
        User existingUser = userRepository.findById(id).orElse(null);
        if (existingUser == null) {
            return null;
        }

        existingUser.setName(user.getName());
        existingUser.setEmail(user.getEmail());
        existingUser.setPhone(user.getPhone());
        existingUser.setPassword(user.getPassword());
        existingUser.setRole(user.getRole());

        return userRepository.save(existingUser);
    }

    public void deleteUser(Integer id) {
        userRepository.deleteById(id);
    }

    public User verifyProvider(Integer id) {
        User user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return null;
        }
        user.setVerified(true);
        return userRepository.save(user);
    }
}
