package com.example.demo.repository;

import com.example.demo.component.Review;
import com.example.demo.component.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review,Integer> {



    List<Review> findByProvider(
            User provider
    );



}
