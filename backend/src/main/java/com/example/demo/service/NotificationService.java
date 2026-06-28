package com.example.demo.service;

import com.example.demo.component.Notification;
import com.example.demo.component.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.example.demo.repository.NotificationRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationService {


    @Autowired
    NotificationRepository notificationRepository;




    public Notification sendNotification(
            Notification notification){



        notification.setCreatedAt(
                LocalDateTime.now()
        );


        notification.setStatus(

                Notification.NotificationStatus.UNREAD

        );



        return notificationRepository.save(
                notification
        );


    }





    public List<Notification> getNotifications(
            User user){



        return notificationRepository.findByUser(
                user
        );



    }




    public Notification markAsRead(
            Integer id){



        Notification notification =

                notificationRepository.findById(id)
                        .orElse(null);



        if(notification==null){

            return null;

        }



        notification.setStatus(

                Notification.NotificationStatus.READ
        );



        return notificationRepository.save(
                notification
        );



    }




}
