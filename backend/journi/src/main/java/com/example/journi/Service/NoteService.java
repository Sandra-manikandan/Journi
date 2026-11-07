package com.example.journi.service;

import com.example.journi.Model.Note;
import com.example.journi.Model.Trip;
import com.example.journi.Model.User;
import com.example.journi.Repository.NoteRepository;
import com.example.journi.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NoteService {

    private final NoteRepository noteRepository;
    private final TripAccessService tripAccessService;

    public NoteService(NoteRepository noteRepository, TripAccessService tripAccessService) {
        this.noteRepository = noteRepository;
        this.tripAccessService = tripAccessService;
    }

    @Transactional(readOnly = true)
    public List<Note> getByTrip(Long tripId, User user) {
        tripAccessService.requireTrip(tripId, user);
        return noteRepository.findByTripIdOrderByIdAsc(tripId);
    }

    @Transactional
    public Note create(Long tripId, Note payload, User user) {
        Trip trip = tripAccessService.requireTrip(tripId, user);
        payload.setId(null);
        payload.setTrip(trip);
        return noteRepository.save(payload);
    }

    @Transactional
    public Note update(Long id, Note payload, User user) {
        Note note = findNote(id);
        tripAccessService.requireTrip(note.getTrip().getId(), user);

        note.setTitle(payload.getTitle());
        note.setContent(payload.getContent());
        note.setCompleted(payload.isCompleted());

        return noteRepository.save(note);
    }

    @Transactional
    public void delete(Long id, User user) {
        Note note = findNote(id);
        tripAccessService.requireTrip(note.getTrip().getId(), user);
        noteRepository.delete(note);
    }

    private Note findNote(Long id) {
        return noteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Note not found with id " + id));
    }
}
