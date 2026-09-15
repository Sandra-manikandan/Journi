package com.example.journi.service;

import com.example.journi.Model.Trip;
import com.example.journi.Repository.TripRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TripService {

    private final TripRepository TripRepository;

    public TripService(TripRepository tripRepository) {
        this.TripRepository = tripRepository;
    }

    public Trip createTrip(Trip trip) {
        return TripRepository.save(trip);
    }

    public List<Trip> getAllTrips() {
        return TripRepository.findAll();
    }
}