package com.example.journi.service;

import com.example.journi.Model.Transport;
import com.example.journi.Model.Trip;
import com.example.journi.Repository.TransportRepository;
import com.example.journi.Repository.TripRepository;
import com.example.journi.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TransportService {

    private final TransportRepository transportRepository;
    private final TripRepository tripRepository;

    public TransportService(TransportRepository transportRepository, TripRepository tripRepository) {
        this.transportRepository = transportRepository;
        this.tripRepository = tripRepository;
    }

    @Transactional(readOnly = true)
    public List<Transport> getByTrip(Long tripId) {
        requireTrip(tripId);
        return transportRepository.findByTripIdOrderByIdAsc(tripId);
    }

    @Transactional
    public Transport create(Long tripId, Transport payload) {
        Trip trip = requireTrip(tripId);
        payload.setId(null);
        payload.setTrip(trip);
        return transportRepository.save(payload);
    }

    @Transactional
    public Transport update(Long id, Transport payload) {
        Transport transport = findTransport(id);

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
    public void delete(Long id) {
        Transport transport = findTransport(id);
        transportRepository.delete(transport);
    }

    private Transport findTransport(Long id) {
        return transportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transport entry not found with id " + id));
    }

    private Trip requireTrip(Long tripId) {
        return tripRepository.findById(tripId)
                .orElseThrow(() -> new ResourceNotFoundException("Trip not found with id " + tripId));
    }
}
