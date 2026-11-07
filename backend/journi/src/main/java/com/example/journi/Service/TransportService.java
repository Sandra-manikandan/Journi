package com.example.journi.service;

import com.example.journi.Model.Transport;
import com.example.journi.Model.Trip;
import com.example.journi.Model.User;
import com.example.journi.Repository.TransportRepository;
import com.example.journi.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TransportService {

    private final TransportRepository transportRepository;
    private final TripAccessService tripAccessService;

    public TransportService(
            TransportRepository transportRepository,
            TripAccessService tripAccessService
    ) {
        this.transportRepository = transportRepository;
        this.tripAccessService = tripAccessService;
    }

    @Transactional(readOnly = true)
    public List<Transport> getByTrip(Long tripId, User user) {
        tripAccessService.requireTrip(tripId, user);
        return transportRepository.findByTripIdOrderByIdAsc(tripId);
    }

    @Transactional
    public Transport create(Long tripId, Transport payload, User user) {
        Trip trip = tripAccessService.requireTrip(tripId, user);
        payload.setId(null);
        payload.setTrip(trip);
        return transportRepository.save(payload);
    }

    @Transactional
    public Transport update(Long id, Transport payload, User user) {
        Transport transport = findTransport(id);
        tripAccessService.requireTrip(transport.getTrip().getId(), user);

        transport.setTransportType(payload.getTransportType());
        transport.setFromLocation(payload.getFromLocation());
        transport.setToLocation(payload.getToLocation());
        transport.setTicketPrice(payload.getTicketPrice());
        transport.setTravelDate(payload.getTravelDate());
        transport.setBookingDetails(payload.getBookingDetails());
        transport.setNotes(payload.getNotes());

        return transportRepository.save(transport);
    }

    @Transactional
    public void delete(Long id, User user) {
        Transport transport = findTransport(id);
        tripAccessService.requireTrip(transport.getTrip().getId(), user);
        transportRepository.delete(transport);
    }

    private Transport findTransport(Long id) {
        return transportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transport entry not found with id " + id));
    }
}
