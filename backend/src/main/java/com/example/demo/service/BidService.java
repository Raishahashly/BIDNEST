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





    public Bid submitBid(Bid bid){


        bid.setCreatedAt(

                LocalDateTime.now()
        );



        bid.setStatus(

                Bid.BidStatus.PENDING
        );



        return bidRepository.save(
                bid
        );


    }



    public List<Bid> getBids(
            ServiceRequest request){


        return bidRepository.findByRequest(
                request
        );


    }




    public Bid acceptBid(
            Long bidId){



        Bid acceptedBid =



                bidRepository.findById(
                                bidId
                        )
                        .orElse(null);




        if(acceptedBid==null){

            return null;

        }




        acceptedBid.setStatus(

                Bid.BidStatus.ACCEPTED
        );



        bidRepository.save(
                acceptedBid
        );




        ServiceRequest request =

                acceptedBid.getRequest();




        List<Bid> bids =


                bidRepository.findByRequest(

                        request
                );





        for(Bid bid : bids){


            if(bid.getId()!=acceptedBid.getId()){


                bid.setStatus(

                        Bid.BidStatus.REJECTED
                );


                bidRepository.save(
                        bid
                );


            }

        }




        request.setStatus(

                ServiceRequest.RequestStatus.ASSIGNED

        );



        requestRepository.save(
                request
        );



        return acceptedBid;



    }






    public Bid withdrawBid(
            Long id){


        Bid bid =


                bidRepository.findById(id)
                        .orElse(null);




        if(bid==null){

            return null;

        }




        bid.setStatus(

                Bid.BidStatus.WITHDRAWN
        );




        return bidRepository.save(
                bid
        );



    }



}

