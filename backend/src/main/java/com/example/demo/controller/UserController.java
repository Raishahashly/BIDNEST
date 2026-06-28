package com.example.demo.controller;

import com.example.demo.component.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.example.demo.service.UserService;

import java.util.List;

@RestController
@RequestMapping("/user")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    @Autowired
    private UserService userService;


    @GetMapping("/{id}")
    public User getUser(@PathVariable Integer id) {

        return userService.getUser(id);

    }
    @GetMapping("/providers")
    public List<User> getProviders(){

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

}
