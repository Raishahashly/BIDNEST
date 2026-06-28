package com.example.demo.component;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
@Entity

@Getter
@Setter

@NoArgsConstructor
@AllArgsConstructor

@ToString
@EqualsAndHashCode

@Builder
public class ServiceRequest {
    public enum RequestStatus {

        OPEN,
        ASSIGNED,
        IN_PROGRESS,
        COMPLETED,
        CANCELLED

    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne
    private User customer;
    @ManyToOne
    private Category category;
    private String title;
    private String description;
    private String address;
    private LocalDate preferredDate;
    private LocalTime preferredTime;
    private double budget;
    @Enumerated(EnumType.STRING)
    private RequestStatus status;
    private LocalDateTime createdAt;
}

