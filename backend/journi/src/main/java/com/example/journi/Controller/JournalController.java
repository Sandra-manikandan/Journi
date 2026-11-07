package com.example.journi.Controller;

import com.example.journi.Model.JournalEntry;
import com.example.journi.Model.User;
import com.example.journi.service.JournalService;
import com.example.journi.config.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class JournalController {

    private final JournalService journalService;

    public JournalController(JournalService journalService) {
        this.journalService = journalService;
    }

    @GetMapping("/api/trips/{tripId}/journal")
    public List<JournalEntry> getEntries(
            @PathVariable Long tripId,
            @CurrentUser User user
    ) {
        return journalService.getByTrip(tripId, user);
    }

    @PostMapping("/api/trips/{tripId}/journal")
    @ResponseStatus(HttpStatus.CREATED)
    public JournalEntry createEntry(
            @PathVariable Long tripId,
            @Valid @RequestBody JournalEntry entry,
            @CurrentUser User user
    ) {
        return journalService.create(tripId, entry, user);
    }

    @PutMapping("/api/journal/{id}")
    public JournalEntry updateEntry(
            @PathVariable Long id,
            @Valid @RequestBody JournalEntry entry,
            @CurrentUser User user
    ) {
        return journalService.update(id, entry, user);
    }

    @DeleteMapping("/api/journal/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteEntry(@PathVariable Long id, @CurrentUser User user) {
        journalService.delete(id, user);
    }
}
