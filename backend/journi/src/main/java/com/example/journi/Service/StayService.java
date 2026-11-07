package com.example.journi.service;

import com.example.journi.Model.Stay;
import com.example.journi.Model.Trip;
import com.example.journi.Model.User;
import com.example.journi.Repository.StayRepository;
import com.example.journi.exception.BadRequestException;
import com.example.journi.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class StayService {

    private final StayRepository stayRepository;
    private final TripAccessService tripAccessService;

    public StayService(StayRepository stayRepository, TripAccessService tripAccessService) {
        this.stayRepository = stayRepository;
        this.tripAccessService = tripAccessService;
    }

    @Transactional(readOnly = true)
    public List<Stay> getByTrip(Long tripId, User user) {
        tripAccessService.requireTrip(tripId, user);
        return stayRepository.findByTripIdOrderByIdAsc(tripId);
    }

    @Transactional
    public Stay create(Long tripId, Stay payload, User user) {
        Trip trip = tripAccessService.requireTrip(tripId, user);
        validateDates(payload);

        payload.setId(null);
        payload.setTrip(trip);
        return stayRepository.save(payload);
    }

    @Transactional
    public Stay update(Long id, Stay payload, User user) {
        Stay stay = findStay(id);
        tripAccessService.requireTrip(stay.getTrip().getId(), user);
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
    public void delete(Long id, User user) {
        Stay stay = findStay(id);
        tripAccessService.requireTrip(stay.getTrip().getId(), user);
        stayRepository.delete(stay);
    }

    private Stay findStay(Long id) {
        return stayRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Stay not found with id " + id));
    }

    private void validateDates(Stay stay) {
        if (stay.getCheckInDate() != null
                && stay.getCheckOutDate() != null
                && stay.getCheckOutDate().isBefore(stay.getCheckInDate())) {
            throw new BadRequestException("Check-out cannot be before check-in.");
        }
    }
}
