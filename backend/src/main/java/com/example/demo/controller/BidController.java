package com.example.demo.controller;

import com.example.demo.component.Bid;
import com.example.demo.component.ServiceRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.example.demo.service.BidService;
import com.example.demo.repository.ServiceRequestRepository; // Added to lookup ServiceRequests

import java.util.List;

@RestController
@RequestMapping("/bid")
@CrossOrigin(origins = "http://localhost:5173")
public class BidController {

    @Autowired
    private BidService bidService;

    @Autowired
    private ServiceRequestRepository requestRepository; // Injected for ID lookup

    @PostMapping
    public Bid submitBid(@RequestBody Bid bid) {
        return bidService.submitBid(bid);
    }

    // 1. Get bids for a specific request ID
    @GetMapping("/{requestId}")
    public List<Bid> getBids(@PathVariable Long requestId) {
        ServiceRequest request = requestRepository.findById(requestId).orElse(null);
        if (request == null) {
            return List.of(); // Return empty list if request not found
        }
        return bidService.getBids(request);
    }

    // 2. Accept a bid (ID parameter changed to Long)
    @PutMapping("/accept/{id}")
    public Bid acceptBid(@PathVariable Long id) {
        return bidService.acceptBid(id);
    }
}
