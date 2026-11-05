package com.example.journi.Controller;

import com.example.journi.Model.Place;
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
    public List<Place> getPlaces(@PathVariable Long tripId) {
        return placeService.getByTrip(tripId);
    }

    @PostMapping("/api/trips/{tripId}/places")
    @ResponseStatus(HttpStatus.CREATED)
    public Place createPlace(@PathVariable Long tripId, @Valid @RequestBody Place place) {
        return placeService.create(tripId, place);
    }

    @PutMapping("/api/places/{id}")
    public Place updatePlace(@PathVariable Long id, @Valid @RequestBody Place place) {
        return placeService.update(id, place);
    }

    @DeleteMapping("/api/places/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePlace(@PathVariable Long id) {
        placeService.delete(id);
    }
}
