package com.example.journi.service;

import com.example.journi.Model.Stay;
import com.example.journi.Model.Trip;
import com.example.journi.Repository.StayRepository;
import com.example.journi.Repository.TripRepository;
import com.example.journi.exception.BadRequestException;
import com.example.journi.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class StayService {

    private final StayRepository stayRepository;
    private final TripRepository tripRepository;

    public StayService(StayRepository stayRepository, TripRepository tripRepository) {
        this.stayRepository = stayRepository;
        this.tripRepository = tripRepository;
    }

    @Transactional(readOnly = true)
    public List<Stay> getByTrip(Long tripId) {
        requireTrip(tripId);
        return stayRepository.findByTripIdOrderByIdAsc(tripId);
    }

    @Transactional
    public Stay create(Long tripId, Stay payload) {
        Trip trip = requireTrip(tripId);
        validateDates(payload);

        payload.setId(null);
        payload.setTrip(trip);
        return stayRepository.save(payload);
    }

    @Transactional
    public Stay update(Long id, Stay payload) {
        Stay stay = findStay(id);
        validateDates(payload);

        stay.setName(payload.getName());
        stay.setLocation(payload.getLocation());
        stay.setPricePerNight(payload.getPricePerNight());
        stay.setNights(payload.getNights());
        stay.setCheckInDate(payload.getCheckInDate());
        stay.setCheckOutDate(payload.getCheckOutDate());
        stay.setBookingInfo(payload.getBookingInfo());
        stay.setNotes(payload.getNotes());

        return stayRepository.save(stay);
    }

    @Transactional
    public void delete(Long id) {
        Stay stay = findStay(id);
        stayRepository.delete(stay);
    }

    private Stay findStay(Long id) {
        return stayRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Stay not found with id " + id));
    }

    private Trip requireTrip(Long tripId) {
        return tripRepository.findById(tripId)
                .orElseThrow(() -> new ResourceNotFoundException("Trip not found with id " + tripId));
    }

    private void validateDates(Stay stay) {
        if (stay.getCheckInDate() != null
                && stay.getCheckOutDate() != null
                && stay.getCheckOutDate().isBefore(stay.getCheckInDate())) {
            throw new BadRequestException("Check-out cannot be before check-in.");
        }
    }
}
