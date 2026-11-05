package com.example.journi.service;

import com.example.journi.Model.Note;
import com.example.journi.Model.Trip;
import com.example.journi.Repository.NoteRepository;
import com.example.journi.Repository.TripRepository;
import com.example.journi.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NoteService {

    private final NoteRepository noteRepository;
    private final TripRepository tripRepository;

    public NoteService(NoteRepository noteRepository, TripRepository tripRepository) {
        this.noteRepository = noteRepository;
        this.tripRepository = tripRepository;
    }

    @Transactional(readOnly = true)
    public List<Note> getByTrip(Long tripId) {
        requireTrip(tripId);
        return noteRepository.findByTripIdOrderByIdAsc(tripId);
    }

    @Transactional
    public Note create(Long tripId, Note payload) {
        Trip trip = requireTrip(tripId);
        payload.setId(null);
        payload.setTrip(trip);
        return noteRepository.save(payload);
    }

    @Transactional
    public Note update(Long id, Note payload) {
        Note note = findNote(id);

        note.setTitle(payload.getTitle());
        note.setContent(payload.getContent());
        note.setCompleted(payload.isCompleted());

        return noteRepository.save(note);
    }

    @Transactional
    public void delete(Long id) {
        Note note = findNote(id);
        noteRepository.delete(note);
    }

    private Note findNote(Long id) {
        return noteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Note not found with id " + id));
    }

    private Trip requireTrip(Long tripId) {
        return tripRepository.findById(tripId)
                .orElseThrow(() -> new ResourceNotFoundException("Trip not found with id " + tripId));
    }
}
