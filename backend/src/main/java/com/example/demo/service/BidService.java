package com.example.demo.service;

import com.example.demo.component.Bid;
import com.example.demo.component.ServiceRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.example.demo.repository.BidRepository;
import com.example.demo.repository.ServiceRequestRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BidService {

    @Autowired
    private BidRepository bidRepository;

    @Autowired
    private ServiceRequestRepository requestRepository;

    @Autowired
    private EmailService emailService;

    public Bid submitBid(Bid bid) {
        bid.setCreatedAt(LocalDateTime.now());
        bid.setStatus(Bid.BidStatus.PENDING);

        Bid savedBid = bidRepository.save(bid);

        // Fetch full request details to email the customer
        if (bid.getRequest() != null && bid.getRequest().getId() != null) {
            ServiceRequest req = requestRepository.findById(bid.getRequest().getId()).orElse(null);
            if (req != null && req.getCustomer() != null) {
                emailService.sendBidNotificationEmail(
                        req.getCustomer().getEmail(),
                        req.getTitle(),
                        bid.getProvider() != null ? bid.getProvider().getName() : "A Service Specialist",
                        bid.getAmount()
                );
            }
        }

        return savedBid;
    }

    public List<Bid> getBids(ServiceRequest request) {
        return bidRepository.findByRequest(request);
    }

    public Bid acceptBid(Long bidId) {
        Bid acceptedBid = bidRepository.findById(bidId).orElse(null);

        if (acceptedBid == null) {
            return null;
        }

        acceptedBid.setStatus(Bid.BidStatus.ACCEPTED);
        bidRepository.save(acceptedBid);

        ServiceRequest request = acceptedBid.getRequest();
        List<Bid> bids = bidRepository.findByRequest(request);

        for (Bid bid : bids) {
            if (!bid.getId().equals(acceptedBid.getId())) {
                bid.setStatus(Bid.BidStatus.REJECTED);
                bidRepository.save(bid);
            }
        }

        request.setStatus(ServiceRequest.RequestStatus.ASSIGNED);
        requestRepository.save(request);

        // Send email to provider informing them of the booking confirmation
        if (acceptedBid.getProvider() != null && request != null) {
            emailService.sendBookingConfirmationEmail(
                    acceptedBid.getProvider().getEmail(),
                    request.getTitle(),
                    request.getCustomer() != null ? request.getCustomer().getName() : "Customer",
                    acceptedBid.getAmount()
            );
        }

        return acceptedBid;
    }

    public Bid withdrawBid(Long id) {
        Bid bid = bidRepository.findById(id).orElse(null);

        if (bid == null) {
            return null;
        }

        bid.setStatus(Bid.BidStatus.WITHDRAWN);
        return bidRepository.save(bid);
    }
}
