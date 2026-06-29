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
public class User {
    public enum Role{

        CUSTOMER,
        PROVIDER,
        ADMIN

    }
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String name;
    private String email ;
    private String phone;
    private String password;

    @Enumerated(EnumType.STRING)
    private Role role;

    private LocalDateTime createdAt;
    //bc enum allows only CUSTOMER,PROVIDER not prov or cust like by using string much safer to use enum
// Just add these fields at the top of your User class:
    private String serviceCategory;
    private Integer experience;
    private String serviceArea;
    private String skills;
    private String profileImage;
    private String about;
    private Double startingPrice;
    private Boolean verified;
    
    // OTP and verification fields
    private String emailOtpCode;
    private LocalDateTime emailOtpExpiry;
    private Boolean emailVerified;

}

