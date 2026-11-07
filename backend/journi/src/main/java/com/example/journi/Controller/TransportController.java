package com.example.journi.Controller;

import com.example.journi.Model.Transport;
import com.example.journi.Model.User;
import com.example.journi.config.CurrentUser;
import com.example.journi.service.TransportService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class TransportController {

    private final TransportService transportService;

    public TransportController(TransportService transportService) {
        this.transportService = transportService;
    }

    @GetMapping("/api/trips/{tripId}/transport")
    public List<Transport> getTransport(@PathVariable Long tripId, @CurrentUser User user) {
        return transportService.getByTrip(tripId, user);
    }

    @PostMapping("/api/trips/{tripId}/transport")
    @ResponseStatus(HttpStatus.CREATED)
    public Transport createTransport(
            @PathVariable Long tripId,
            @Valid @RequestBody Transport transport,
            @CurrentUser User user
    ) {
        return transportService.create(tripId, transport, user);
    }

    @PutMapping("/api/transport/{id}")
    public Transport updateTransport(
            @PathVariable Long id,
            @Valid @RequestBody Transport transport,
            @CurrentUser User user
    ) {
        return transportService.update(id, transport, user);
    }

    @DeleteMapping("/api/transport/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTransport(@PathVariable Long id, @CurrentUser User user) {
        transportService.delete(id, user);
    }
}
