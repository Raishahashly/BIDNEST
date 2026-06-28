package com.example.demo.service;

import com.example.demo.component.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import com.example.demo.repository.UserRepository;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;



    public User register(User user){

        System.out.println("========== REGISTER ==========");
        System.out.println("ID = " + user.getId());
        System.out.println("Email = " + user.getEmail());
        System.out.println("Role = " + user.getRole());

        User existingUser = userRepository.findByEmail(user.getEmail());

        System.out.println("Existing User = " + existingUser);

        if(existingUser != null){
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already exists"
            );
        }

        user.setCreatedAt(LocalDateTime.now());

        if(user.getVerified() == null){
            user.setVerified(false);
        }

        if(user.getProfileImage() == null){
            user.setProfileImage("");
        }

        System.out.println("Saving user...");

        return userRepository.save(user);
    }





    public User login(String email,
                      String password){


        User user =
                userRepository.findByEmail(email);



        if(user==null){

            throw new RuntimeException(
                    "User Not Found"
            );

        }



        if(!user.getPassword().equals(password)){


            throw new RuntimeException(
                    "Wrong Password"
            );

        }


        return user;

    }




    public User getUser(Integer id){

        return userRepository.findById(id)
                .orElse(null);

    }





    public List<User> getAllUsers(){

        return userRepository.findAll();

    }
    public List<User> getProviders(){

        return userRepository.findByRole(User.Role.PROVIDER);

    }





    public User updateUser(Integer id,
                           User user){


        User existingUser =
                userRepository.findById(id)
                        .orElse(null);


        if(existingUser==null){

            return null;

        }



        existingUser.setName(user.getName());

        existingUser.setEmail(user.getEmail());

        existingUser.setPhone(user.getPhone());

        existingUser.setPassword(user.getPassword());

        existingUser.setRole(user.getRole());



        return userRepository.save(existingUser);

    }





    public void deleteUser(Integer id){

        userRepository.deleteById(id);

    }
    // Add this method inside your UserService class (service/UserService.java)
    public User verifyProvider(Integer id) {
        User user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return null;
        }

        // TODO: Adjust this line to match your actual User entity property
        // Example 1 (if you have a boolean verification flag):
        // user.setVerified(true);

        // Example 2 (if you use a status field):
        // user.setStatus("VERIFIED");

        return userRepository.save(user);
    }


}
