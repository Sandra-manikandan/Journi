package com.example.journi.service;

import com.example.journi.Model.Place;
import com.example.journi.Model.Trip;
import com.example.journi.Repository.PlaceRepository;
import com.example.journi.Repository.TripRepository;
import com.example.journi.exception.BadRequestException;
import com.example.journi.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PlaceService {

    private final PlaceRepository placeRepository;
    private final TripRepository tripRepository;

    public PlaceService(PlaceRepository placeRepository, TripRepository tripRepository) {
        this.placeRepository = placeRepository;
        this.tripRepository = tripRepository;
    }

    @Transactional(readOnly = true)
    public List<Place> getByTrip(Long tripId) {
        requireTrip(tripId);
        return placeRepository.findByTripIdOrderByIdAsc(tripId);
    }

    @Transactional
    public Place create(Long tripId, Place payload) {
        Trip trip = requireTrip(tripId);
        normalizeStatus(payload);

        payload.setId(null);
        payload.setTrip(trip);
        return placeRepository.save(payload);
    }

    @Transactional
    public Place update(Long id, Place payload) {
        Place place = findPlace(id);
        normalizeStatus(payload);

        place.setName(payload.getName());
        place.setLocation(payload.getLocation());
        place.setEntryFee(payload.getEntryFee());
        place.setBestTime(payload.getBestTime());
        place.setOpeningHours(payload.getOpeningHours());
        place.setMapsLink(payload.getMapsLink());
        place.setNotes(payload.getNotes());
        place.setStatus(payload.getStatus());

        return placeRepository.save(place);
    }

    @Transactional
    public void delete(Long id) {
        Place place = findPlace(id);
        placeRepository.delete(place);
    }

    private Place findPlace(Long id) {
        return placeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Place not found with id " + id));
    }

    private Trip requireTrip(Long tripId) {
        return tripRepository.findById(tripId)
                .orElseThrow(() -> new ResourceNotFoundException("Trip not found with id " + tripId));
    }

    private void normalizeStatus(Place place) {
        if (place.getStatus() == null || place.getStatus().isBlank()) {
            place.setStatus(Place.PLANNED);
            return;
        }

        String status = place.getStatus().trim().toUpperCase();
        if (!Place.PLANNED.equals(status) && !Place.VISITED.equals(status)) {
            throw new BadRequestException("Place status must be PLANNED or VISITED.");
        }
        place.setStatus(status);
    }
}
