package com.example.journi.Controller;

import com.example.journi.Model.Note;
import com.example.journi.Model.User;
import com.example.journi.config.CurrentUser;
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
    public List<Note> getNotes(@PathVariable Long tripId, @CurrentUser User user) {
        return noteService.getByTrip(tripId, user);
    }

    @PostMapping("/api/trips/{tripId}/notes")
    @ResponseStatus(HttpStatus.CREATED)
    public Note createNote(
            @PathVariable Long tripId,
            @Valid @RequestBody Note note,
            @CurrentUser User user
    ) {
        return noteService.create(tripId, note, user);
    }

    @PutMapping("/api/notes/{id}")
    public Note updateNote(
            @PathVariable Long id,
            @Valid @RequestBody Note note,
            @CurrentUser User user
    ) {
        return noteService.update(id, note, user);
    }

    @DeleteMapping("/api/notes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteNote(@PathVariable Long id, @CurrentUser User user) {
        noteService.delete(id, user);
    }
}
