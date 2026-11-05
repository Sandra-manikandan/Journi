package com.example.journi.service;

import com.example.journi.Model.*;
import com.example.journi.Repository.*;
import com.example.journi.dto.TripSummary;
import com.example.journi.exception.BadRequestException;
import com.example.journi.exception.ResourceNotFoundException;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class TripService {

    private final TripRepository tripRepository;
    private final StayRepository stayRepository;
    private final PlaceRepository placeRepository;
    private final FoodRepository foodRepository;
    private final TransportRepository transportRepository;
    private final ExpenseRepository expenseRepository;
    private final NoteRepository noteRepository;

    public TripService(
            TripRepository tripRepository,
            StayRepository stayRepository,
            PlaceRepository placeRepository,
            FoodRepository foodRepository,
            TransportRepository transportRepository,
            ExpenseRepository expenseRepository,
            NoteRepository noteRepository
    ) {
        this.tripRepository = tripRepository;
        this.stayRepository = stayRepository;
        this.placeRepository = placeRepository;
        this.foodRepository = foodRepository;
        this.transportRepository = transportRepository;
        this.expenseRepository = expenseRepository;
        this.noteRepository = noteRepository;
    }

    @Transactional(readOnly = true)
    public List<Trip> getAllTrips() {
        return tripRepository.findAll(Sort.by(Sort.Direction.ASC, "startDate"));
    }

    @Transactional(readOnly = true)
    public Trip getTrip(Long id) {
        return findTrip(id);
    }

    @Transactional
    public Trip createTrip(Trip trip) {
        validateDates(trip);
        trip.setId(null);
        return tripRepository.save(trip);
    }

    @Transactional
    public Trip updateTrip(Long id, Trip payload) {
        Trip trip = findTrip(id);
        validateDates(payload);

        trip.setName(payload.getName());
        trip.setDestination(payload.getDestination());
        trip.setStartDate(payload.getStartDate());
        trip.setEndDate(payload.getEndDate());
        trip.setDescription(payload.getDescription());
        trip.setBudget(payload.getBudget());

        return tripRepository.save(trip);
    }

    @Transactional
    public void deleteTrip(Long id) {
        Trip trip = findTrip(id);
        tripRepository.delete(trip);
    }

    @Transactional(readOnly = true)
    public TripSummary getSummary(Long id) {
        Trip trip = findTrip(id);

        List<Stay> stays = stayRepository.findByTripIdOrderByIdAsc(id);
        List<Place> places = placeRepository.findByTripIdOrderByIdAsc(id);
        List<Food> foods = foodRepository.findByTripIdOrderByIdAsc(id);
        List<Transport> transports = transportRepository.findByTripIdOrderByIdAsc(id);
        List<Expense> expenses = expenseRepository.findByTripIdOrderByIdAsc(id);
        List<Note> notes = noteRepository.findByTripIdOrderByIdAsc(id);

        BigDecimal totalStayCost = stays.stream()
                .map(Stay::getTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalEstimated = expenses.stream()
                .map(Expense::getEstimatedAmount)
                .filter(value -> value != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalActual = expenses.stream()
                .map(Expense::getActualAmount)
                .filter(value -> value != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal budget = trip.getBudget() == null ? BigDecimal.ZERO : trip.getBudget();

        int plannedPlaces = (int) places.stream()
                .filter(place -> Place.PLANNED.equals(place.getStatus()))
                .count();

        int visitedPlaces = (int) places.stream()
                .filter(place -> Place.VISITED.equals(place.getStatus()))
                .count();

        int completedNotes = (int) notes.stream()
                .filter(Note::isCompleted)
                .count();

        String primaryStay = stays.isEmpty() ? null : stays.get(0).getName();

        return new TripSummary(
                trip.getId(),
                trip.getName(),
                trip.getDestination(),
                trip.getStartDate(),
                trip.getEndDate(),
                trip.getDescription(),
                budget,
                trip.getDurationDays(),
                stays.size(),
                totalStayCost,
                primaryStay,
                places.size(),
                plannedPlaces,
                visitedPlaces,
                foods.size(),
                transports.size(),
                notes.size(),
                completedNotes,
                totalEstimated,
                totalActual,
                budget.subtract(totalActual),
                budget.subtract(totalEstimated)
        );
    }

    private Trip findTrip(Long id) {
        return tripRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Trip not found with id " + id));
    }

    private void validateDates(Trip trip) {
        if (trip.getStartDate() != null
                && trip.getEndDate() != null
                && trip.getEndDate().isBefore(trip.getStartDate())) {
            throw new BadRequestException("The end date cannot be before the start date.");
        }
    }
}
