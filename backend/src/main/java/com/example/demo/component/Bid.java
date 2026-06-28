package com.example.demo.component;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.time.LocalTime;
@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString
@EqualsAndHashCode
public class Bid {
    public enum BidStatus {

        PENDING,
        ACCEPTED,
        REJECTED,
        WITHDRAWN

    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private double amount;

    @ManyToOne
    private User provider;
    @Enumerated(EnumType.STRING)
    private  BidStatus status;
    private String message;

    @ManyToOne
    private ServiceRequest request;
    private LocalTime availableTime;
    private Integer estimatedDuration;
    private LocalDateTime createdAt;
}

