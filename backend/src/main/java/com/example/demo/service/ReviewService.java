package com.example.demo.service;

import com.example.demo.component.Review;
import com.example.demo.component.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.example.demo.repository.ReviewRepository;
import com.example.demo.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
@Service
public class ReviewService {


    @Autowired
    private ReviewRepository reviewRepository;


    @Autowired
    private UserRepository userRepository;



    public Review addReview(Review review){

        review.setReviewDate(LocalDateTime.now());

        return reviewRepository.save(review);

    }




    public List<Review> getReviews(Integer providerId){


        User provider =
                userRepository.findById(providerId)
                        .orElse(null);



        if(provider==null){

            return List.of();

        }



        return reviewRepository.findByProvider(provider);

    }




    public void deleteReview(Integer id){

        reviewRepository.deleteById(id);

    }


}
