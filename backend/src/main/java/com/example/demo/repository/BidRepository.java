package com.example.demo.repository;

import com.example.demo.component.Bid;
import com.example.demo.component.ServiceRequest;
import com.example.demo.component.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BidRepository extends JpaRepository<Bid,Long> {


    List<Bid> findByRequest(ServiceRequest request);


    List<Bid> findByProvider(User provider);


    List<Bid> findByStatus(Bid.BidStatus status);


}
