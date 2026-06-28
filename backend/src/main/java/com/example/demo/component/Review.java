package com.example.demo.component;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
@EqualsAndHashCode
@Builder
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;


    /*
    Customer who wrote review
     */
    @ManyToOne
    private User customer;



    /*
    Provider receiving review
     */

    @ManyToOne
    private User provider;



    /*
    Service for which review given
     */

    @OneToOne
    private ServiceRequest request;


    /*
    1-5 stars
     */

    private Integer rating;


    /*
    Comment
     */

    private String comment;


    private LocalDateTime reviewDate;

}
