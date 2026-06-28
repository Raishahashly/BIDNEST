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
    public User register(@RequestBody User user){
        System.out.println("ID before save = " + user.getId());
        return userService.register(user);

    }



    @PostMapping("/login")
    public User login(@RequestBody User user){

        return userService.login(
                user.getEmail(),
                user.getPassword()
        );
    }

}
