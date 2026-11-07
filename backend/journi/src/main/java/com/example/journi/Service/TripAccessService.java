package com.example.journi.service;

import com.example.journi.Model.Trip;
import com.example.journi.Model.User;
import com.example.journi.Repository.TripRepository;
import com.example.journi.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TripAccessService {

    private final TripRepository tripRepository;

    public TripAccessService(TripRepository tripRepository) {
        this.tripRepository = tripRepository;
    }

    @Transactional(readOnly = true)
    public Trip requireTrip(Long tripId, User user) {
        return tripRepository.findByIdAndUserId(tripId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Trip not found with id " + tripId));
    }
}
