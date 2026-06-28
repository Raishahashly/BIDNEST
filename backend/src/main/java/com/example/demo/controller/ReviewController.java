package com.example.demo.controller;

import com.example.demo.component.Review;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.example.demo.service.ReviewService;

import java.util.List;

@RestController
@RequestMapping("/review")
@CrossOrigin(origins = "http://localhost:5173")
public class ReviewController {


    @Autowired
    ReviewService reviewService;



    @PostMapping
    public Review addReview(
            @RequestBody Review review){

        return reviewService.addReview(review);

    }




    @GetMapping("/{providerId}")
    public List<Review> getReviews(
            @PathVariable Integer providerId){

        return reviewService.getReviews(providerId);

    }


}
