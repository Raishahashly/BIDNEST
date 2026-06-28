package com.example.demo.controller;

import com.example.demo.component.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.example.demo.service.UserService;

import java.util.List;

@RestController
@RequestMapping("/admin")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminController {



    @Autowired
    UserService userService;



    @GetMapping("/users")
    public List<User> getAllUsers(){

        return userService.getAllUsers();

    }



    @PutMapping("/verify/{id}")
    public User verifyProvider(@PathVariable Integer id){

        return userService.verifyProvider(id);

    }




    @DeleteMapping("/user/{id}")
    public String deleteUser(@PathVariable Integer id){

        userService.deleteUser(id);

        return "Deleted Successfully";

    }


}
