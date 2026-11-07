package com.example.journi.Controller;

import com.example.journi.Model.Trip;
import com.example.journi.Model.User;
import com.example.journi.config.CurrentUser;
import com.example.journi.dto.TripSummary;
import com.example.journi.dto.TripSuccessRequest;
import com.example.journi.service.TripService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
public class TripController {

    private final TripService tripService;

    public TripController(TripService tripService) {
        this.tripService = tripService;
    }

    @GetMapping
    public List<Trip> getAllTrips(@CurrentUser User user) {
        return tripService.getTripsForUser(user);
    }

    @GetMapping("/{id}")
    public Trip getTrip(@PathVariable Long id, @CurrentUser User user) {
        return tripService.getTrip(id, user);
    }

    @GetMapping("/{id}/summary")
    public TripSummary getSummary(@PathVariable Long id, @CurrentUser User user) {
        return tripService.getSummary(id, user);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Trip createTrip(@Valid @RequestBody Trip trip, @CurrentUser User user) {
        return tripService.createTrip(trip, user);
    }

    @PutMapping("/{id}")
    public Trip updateTrip(
            @PathVariable Long id,
            @Valid @RequestBody Trip trip,
            @CurrentUser User user
    ) {
        return tripService.updateTrip(id, trip, user);
    }

    @PatchMapping("/{id}/success")
    public Trip setSuccess(
            @PathVariable Long id,
            @Valid @RequestBody TripSuccessRequest request,
            @CurrentUser User user
    ) {
        return tripService.setSuccess(id, request, user);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTrip(@PathVariable Long id, @CurrentUser User user) {
        tripService.deleteTrip(id, user);
    }
}
