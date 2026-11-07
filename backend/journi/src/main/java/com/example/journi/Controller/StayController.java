package com.example.journi.Controller;

import com.example.journi.Model.Stay;
import com.example.journi.Model.User;
import com.example.journi.config.CurrentUser;
import com.example.journi.service.StayService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class StayController {

    private final StayService stayService;

    public StayController(StayService stayService) {
        this.stayService = stayService;
    }

    @GetMapping("/api/trips/{tripId}/stays")
    public List<Stay> getStays(@PathVariable Long tripId, @CurrentUser User user) {
        return stayService.getByTrip(tripId, user);
    }

    @PostMapping("/api/trips/{tripId}/stays")
    @ResponseStatus(HttpStatus.CREATED)
    public Stay createStay(
            @PathVariable Long tripId,
            @Valid @RequestBody Stay stay,
            @CurrentUser User user
    ) {
        return stayService.create(tripId, stay, user);
    }

    @PutMapping("/api/stays/{id}")
    public Stay updateStay(
            @PathVariable Long id,
            @Valid @RequestBody Stay stay,
            @CurrentUser User user
    ) {
        return stayService.update(id, stay, user);
    }

    @DeleteMapping("/api/stays/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStay(@PathVariable Long id, @CurrentUser User user) {
        stayService.delete(id, user);
    }
}
