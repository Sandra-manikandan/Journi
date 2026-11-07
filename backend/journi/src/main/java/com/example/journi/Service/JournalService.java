package com.example.journi.service;

import com.example.journi.Model.JournalEntry;
import com.example.journi.Model.Trip;
import com.example.journi.Model.User;
import com.example.journi.Repository.JournalEntryRepository;
import com.example.journi.exception.BadRequestException;
import com.example.journi.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class JournalService {

    private final JournalEntryRepository journalRepository;
    private final TripAccessService tripAccessService;

    public JournalService(
            JournalEntryRepository journalRepository,
            TripAccessService tripAccessService
    ) {
        this.journalRepository = journalRepository;
        this.tripAccessService = tripAccessService;
    }

    @Transactional(readOnly = true)
    public List<JournalEntry> getByTrip(Long tripId, User user) {
        tripAccessService.requireTrip(tripId, user);
        return journalRepository.findByTripIdOrderByEntryDateDescIdDesc(tripId);
    }

    @Transactional
    public JournalEntry create(Long tripId, JournalEntry payload, User user) {
        Trip trip = tripAccessService.requireTrip(tripId, user);
        requireSuccessful(trip);

        payload.setId(null);
        payload.setTrip(trip);

        if (payload.getEntryDate() == null) {
            payload.setEntryDate(LocalDate.now());
        }

        return journalRepository.save(payload);
    }

    @Transactional
    public JournalEntry update(Long id, JournalEntry payload, User user) {
        JournalEntry entry = findEntry(id);
        Trip trip = tripAccessService.requireTrip(entry.getTrip().getId(), user);
        requireSuccessful(trip);

        entry.setEntryDate(payload.getEntryDate());
        entry.setTitle(payload.getTitle());
        entry.setContent(payload.getContent());

        return journalRepository.save(entry);
    }

    @Transactional
    public void delete(Long id, User user) {
        JournalEntry entry = findEntry(id);
        tripAccessService.requireTrip(entry.getTrip().getId(), user);
        journalRepository.delete(entry);
    }

    private JournalEntry findEntry(Long id) {
        return journalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Journal entry not found with id " + id));
    }

    private void requireSuccessful(Trip trip) {
        if (!trip.isSuccessful()) {
            throw new BadRequestException(
                    "Mark this trip as successful before writing in its journal."
            );
        }
    }
}
