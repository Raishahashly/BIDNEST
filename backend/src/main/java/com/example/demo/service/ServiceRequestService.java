package com.example.demo.service;

import com.example.demo.component.ServiceRequest;
import com.example.demo.component.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.example.demo.repository.ServiceRequestRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ServiceRequestService {


    @Autowired
    private ServiceRequestRepository requestRepository;



    public ServiceRequest createRequest(ServiceRequest request){

        try{

            System.out.println("========== REQUEST ==========");
            System.out.println(request);

            request.setCreatedAt(LocalDateTime.now());

            request.setStatus(ServiceRequest.RequestStatus.OPEN);

            return requestRepository.save(request);

        }
        catch(Exception e){

            e.printStackTrace();

            throw e;

        }

    }



    public List<ServiceRequest> getRequests(){


        return requestRepository.findAll();

    }



    public List<ServiceRequest> getCustomerRequests(
            User customer){



        return requestRepository.findByCustomer(
                customer
        );


    }




    public ServiceRequest updateRequest(

            Long id,

            ServiceRequest request){


        ServiceRequest existingRequest =


                requestRepository.findById(id)
                        .orElse(null);



        if(existingRequest==null){

            return null;

        }



        existingRequest.setTitle(
                request.getTitle()
        );



        existingRequest.setDescription(
                request.getDescription()
        );



        existingRequest.setBudget(
                request.getBudget()
        );


        existingRequest.setAddress(
                request.getAddress()
        );


        existingRequest.setPreferredDate(
                request.getPreferredDate()
        );


        existingRequest.setPreferredTime(
                request.getPreferredTime()
        );



        return requestRepository.save(

                existingRequest

        );


    }




    public void deleteRequest(Long id){


        requestRepository.deleteById(id);

    }


}

