package com.example.journi.service;

import com.example.journi.Model.Place;
import com.example.journi.Model.Trip;
import com.example.journi.Model.User;
import com.example.journi.Repository.PlaceRepository;
import com.example.journi.exception.BadRequestException;
import com.example.journi.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PlaceService {

    private final PlaceRepository placeRepository;
    private final TripAccessService tripAccessService;

    public PlaceService(PlaceRepository placeRepository, TripAccessService tripAccessService) {
        this.placeRepository = placeRepository;
        this.tripAccessService = tripAccessService;
    }

    @Transactional(readOnly = true)
    public List<Place> getByTrip(Long tripId, User user) {
        tripAccessService.requireTrip(tripId, user);
        return placeRepository.findByTripIdOrderByIdAsc(tripId);
    }

    @Transactional
    public Place create(Long tripId, Place payload, User user) {
        Trip trip = tripAccessService.requireTrip(tripId, user);
        normalizeStatus(payload);

        payload.setId(null);
        payload.setTrip(trip);
        return placeRepository.save(payload);
    }

    @Transactional
    public Place update(Long id, Place payload, User user) {
        Place place = findPlace(id);
        tripAccessService.requireTrip(place.getTrip().getId(), user);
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
    public void delete(Long id, User user) {
        Place place = findPlace(id);
        tripAccessService.requireTrip(place.getTrip().getId(), user);
        placeRepository.delete(place);
    }

    private Place findPlace(Long id) {
        return placeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Place not found with id " + id));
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
