package com.example.demo.controller;

import com.example.demo.component.ServiceRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.example.demo.service.ServiceRequestService;

import java.util.List;

@RestController
@RequestMapping("/request")
@CrossOrigin(origins = "http://localhost:5173")
public class ServiceRequestController {



    @Autowired
    ServiceRequestService serviceRequestService;




    @PostMapping
    public ServiceRequest createRequest(
            @RequestBody ServiceRequest request){

        return serviceRequestService.createRequest(request);

    }




    @GetMapping
    public List<ServiceRequest> getRequests(){

        return serviceRequestService.getRequests();

    }




    @PutMapping("/{id}")
    public ServiceRequest updateRequest(
            @PathVariable Long id,
            @RequestBody ServiceRequest request){


        return serviceRequestService.updateRequest(
                id,
                request
        );

    }



    @DeleteMapping("/{id}")
    public String deleteRequest(
            @PathVariable Long id){

        serviceRequestService.deleteRequest(id);

        return "Deleted";


    }

}
