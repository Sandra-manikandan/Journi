package com.example.journi.Controller;

import com.example.journi.Model.Place;
import com.example.journi.Model.User;
import com.example.journi.config.CurrentUser;
import com.example.journi.service.PlaceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class PlaceController {

    private final PlaceService placeService;

    public PlaceController(PlaceService placeService) {
        this.placeService = placeService;
    }

    @GetMapping("/api/trips/{tripId}/places")
    public List<Place> getPlaces(@PathVariable Long tripId, @CurrentUser User user) {
        return placeService.getByTrip(tripId, user);
    }

    @PostMapping("/api/trips/{tripId}/places")
    @ResponseStatus(HttpStatus.CREATED)
    public Place createPlace(
            @PathVariable Long tripId,
            @Valid @RequestBody Place place,
            @CurrentUser User user
    ) {
        return placeService.create(tripId, place, user);
    }

    @PutMapping("/api/places/{id}")
    public Place updatePlace(
            @PathVariable Long id,
            @Valid @RequestBody Place place,
            @CurrentUser User user
    ) {
        return placeService.update(id, place, user);
    }

    @DeleteMapping("/api/places/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePlace(@PathVariable Long id, @CurrentUser User user) {
        placeService.delete(id, user);
    }
}
