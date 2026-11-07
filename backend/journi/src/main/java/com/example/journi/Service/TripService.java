package com.example.journi.service;

import com.example.journi.Model.*;
import com.example.journi.Repository.*;
import com.example.journi.dto.TripSummary;
import com.example.journi.dto.TripSuccessRequest;
import com.example.journi.exception.BadRequestException;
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
    private final JournalEntryRepository journalRepository;
    private final TripAccessService tripAccessService;

    public TripService(
            TripRepository tripRepository,
            StayRepository stayRepository,
            PlaceRepository placeRepository,
            FoodRepository foodRepository,
            TransportRepository transportRepository,
            ExpenseRepository expenseRepository,
            NoteRepository noteRepository,
            JournalEntryRepository journalRepository,
            TripAccessService tripAccessService
    ) {
        this.tripRepository = tripRepository;
        this.stayRepository = stayRepository;
        this.placeRepository = placeRepository;
        this.foodRepository = foodRepository;
        this.transportRepository = transportRepository;
        this.expenseRepository = expenseRepository;
        this.noteRepository = noteRepository;
        this.journalRepository = journalRepository;
        this.tripAccessService = tripAccessService;
    }

    @Transactional(readOnly = true)
    public List<Trip> getTripsForUser(User user) {
        return tripRepository.findByUserIdOrderByStartDateAsc(user.getId());
    }

    @Transactional(readOnly = true)
    public Trip getTrip(Long id, User user) {
        return tripAccessService.requireTrip(id, user);
    }

    @Transactional
    public Trip createTrip(Trip trip, User user) {
        validateDates(trip);

        trip.setId(null);
        trip.setUser(user);

        if (!trip.isSuccessful()) {
            trip.setSatisfaction(null);
        }

        return tripRepository.save(trip);
    }

    @Transactional
    public Trip updateTrip(Long id, Trip payload, User user) {
        Trip trip = tripAccessService.requireTrip(id, user);
        validateDates(payload);

        trip.setName(payload.getName());
        trip.setDestination(payload.getDestination());
        trip.setStartDate(payload.getStartDate());
        trip.setEndDate(payload.getEndDate());
        trip.setDescription(payload.getDescription());
        trip.setBudget(payload.getBudget());
        trip.setPartners(payload.getPartners());
        trip.setSuccessful(payload.isSuccessful());

        if (payload.isSuccessful()) {
            trip.setSatisfaction(payload.getSatisfaction());
        } else {
            trip.setSatisfaction(null);
        }

        return tripRepository.save(trip);
    }

    @Transactional
    public Trip setSuccess(Long id, TripSuccessRequest request, User user) {
        Trip trip = tripAccessService.requireTrip(id, user);

        trip.setSuccessful(request.successful());
        trip.setSatisfaction(request.successful() ? request.satisfaction() : null);

        return tripRepository.save(trip);
    }

    @Transactional
    public void deleteTrip(Long id, User user) {
        Trip trip = tripAccessService.requireTrip(id, user);
        tripRepository.delete(trip);
    }

    @Transactional(readOnly = true)
    public TripSummary getSummary(Long id, User user) {
        Trip trip = tripAccessService.requireTrip(id, user);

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
                trip.getPartners(),
                trip.isSuccessful(),
                trip.getSatisfaction(),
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
                (int) journalRepository.countByTripId(id),
                totalEstimated,
                totalActual,
                budget.subtract(totalActual),
                budget.subtract(totalEstimated)
        );
    }

    private void validateDates(Trip trip) {
        if (trip.getStartDate() != null
                && trip.getEndDate() != null
                && trip.getEndDate().isBefore(trip.getStartDate())) {
            throw new BadRequestException("The end date cannot be before the start date.");
        }
    }
}
