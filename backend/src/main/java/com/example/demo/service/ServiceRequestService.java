package com.example.demo.service;

import com.example.demo.component.ServiceRequest;
import com.example.demo.component.User;
import com.example.demo.component.Bid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.example.demo.repository.ServiceRequestRepository;
import com.example.demo.repository.BidRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ServiceRequestService {

    @Autowired
    private ServiceRequestRepository requestRepository;

    @Autowired
    private BidRepository bidRepository;

    @Autowired
    private EmailService emailService;

    public ServiceRequest createRequest(ServiceRequest request) {
        try {
            System.out.println("========== CREATE REQUEST ==========");
            System.out.println(request);

            request.setCreatedAt(LocalDateTime.now());
            request.setStatus(ServiceRequest.RequestStatus.OPEN);

            return requestRepository.save(request);
        } catch (Exception e) {
            e.printStackTrace();
            throw e;
        }
    }

    public List<ServiceRequest> getRequests() {
        return requestRepository.findAll();
    }

    public List<ServiceRequest> getCustomerRequests(User customer) {
        return requestRepository.findByCustomer(customer);
    }

    public ServiceRequest updateRequest(Long id, ServiceRequest request) {
        ServiceRequest existingRequest = requestRepository.findById(id).orElse(null);

        if (existingRequest == null) {
            return null;
        }

        // Detect cancellation: If request changes from ASSIGNED back to OPEN/CANCELLED
        boolean wasAssigned = existingRequest.getStatus() == ServiceRequest.RequestStatus.ASSIGNED;
        boolean nowCancelled = request.getStatus() == ServiceRequest.RequestStatus.CANCELLED || 
                               request.getStatus() == ServiceRequest.RequestStatus.OPEN;

        if (wasAssigned && nowCancelled) {
            // Find the accepted bid and notify the provider
            List<Bid> bids = bidRepository.findByRequest(existingRequest);
            for (Bid bid : bids) {
                if (bid.getStatus() == Bid.BidStatus.ACCEPTED) {
                    // Revert bid status to PENDING or WITHDRAWN
                    bid.setStatus(Bid.BidStatus.PENDING);
                    bidRepository.save(bid);

                    // Email provider about booking cancellation
                    if (bid.getProvider() != null) {
                        emailService.sendBookingCancelledEmail(
                                bid.getProvider().getEmail(),
                                existingRequest.getTitle(),
                                existingRequest.getCustomer() != null ? existingRequest.getCustomer().getName() : "Customer"
                        );
                    }
                }
            }
        }

        existingRequest.setTitle(request.getTitle());
        existingRequest.setDescription(request.getDescription());
        existingRequest.setBudget(request.getBudget());
        existingRequest.setAddress(request.getAddress());
        existingRequest.setPreferredDate(request.getPreferredDate());
        existingRequest.setPreferredTime(request.getPreferredTime());

        if (request.getStatus() != null) {
            existingRequest.setStatus(request.getStatus());
        }

        return requestRepository.save(existingRequest);
    }

    public void deleteRequest(Long id) {
        requestRepository.deleteById(id);
    }
}
