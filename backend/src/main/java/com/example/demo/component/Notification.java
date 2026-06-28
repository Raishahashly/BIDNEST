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
public class Notification {



    public enum NotificationStatus{

        UNREAD,

        READ

    }




    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;



    /*
    Notification belongs to
    one user
     */


    @ManyToOne
    private User user;



    private String message;



    @Enumerated(EnumType.STRING)
    private NotificationStatus status;



    private LocalDateTime createdAt;



}
