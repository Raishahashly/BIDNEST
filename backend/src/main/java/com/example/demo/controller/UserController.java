package com.example.demo.controller;

import com.example.demo.component.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.example.demo.service.UserService;
import com.example.demo.service.EmailService;

import java.util.List;

@RestController
@RequestMapping("/user")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private EmailService emailService;

    @GetMapping("/{id}")
    public User getUser(@PathVariable Integer id) {
        return userService.getUser(id);
    }

    @GetMapping("/providers")
    public List<User> getProviders() {
        return userService.getProviders();
    }

    @PutMapping("/{id}")
    public User updateUser(
            @PathVariable Integer id,
            @RequestBody User user) {
        return userService.updateUser(id, user);
    }

    @DeleteMapping("/{id}")
    public String deleteUser(
            @PathVariable Integer id) {
        userService.deleteUser(id);
        return "User deleted successfully";
    }

    @PostMapping("/invite")
    public String inviteSpecialist(@RequestParam Integer providerId, @RequestParam Integer customerId) {
        User provider = userService.getUser(providerId);
        User customer = userService.getUser(customerId);
        if (provider != null && customer != null) {
            emailService.sendInviteNotificationEmail(
                    provider.getEmail(),
                    customer.getName(),
                    provider.getServiceCategory() != null ? provider.getServiceCategory() : "Home Services"
            );
            return "Invited successfully";
        }
        return "Failed to invite";
    }
}
