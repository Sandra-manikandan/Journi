package com.example.journi.Controller;

import com.example.journi.Model.Note;
import com.example.journi.service.NoteService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class NoteController {

    private final NoteService noteService;

    public NoteController(NoteService noteService) {
        this.noteService = noteService;
    }

    @GetMapping("/api/trips/{tripId}/notes")
    public List<Note> getNotes(@PathVariable Long tripId) {
        return noteService.getByTrip(tripId);
    }

    @PostMapping("/api/trips/{tripId}/notes")
    @ResponseStatus(HttpStatus.CREATED)
    public Note createNote(@PathVariable Long tripId, @Valid @RequestBody Note note) {
        return noteService.create(tripId, note);
    }

    @PutMapping("/api/notes/{id}")
    public Note updateNote(@PathVariable Long id, @Valid @RequestBody Note note) {
        return noteService.update(id, note);
    }

    @DeleteMapping("/api/notes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteNote(@PathVariable Long id) {
        noteService.delete(id);
    }
}
