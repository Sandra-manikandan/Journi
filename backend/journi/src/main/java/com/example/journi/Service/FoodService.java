package com.example.journi.service;

import com.example.journi.Model.Food;
import com.example.journi.Model.Trip;
import com.example.journi.Model.User;
import com.example.journi.Repository.FoodRepository;
import com.example.journi.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FoodService {

    private final FoodRepository foodRepository;
    private final TripAccessService tripAccessService;

    public FoodService(FoodRepository foodRepository, TripAccessService tripAccessService) {
        this.foodRepository = foodRepository;
        this.tripAccessService = tripAccessService;
    }

    @Transactional(readOnly = true)
    public List<Food> getByTrip(Long tripId, User user) {
        tripAccessService.requireTrip(tripId, user);
        return foodRepository.findByTripIdOrderByIdAsc(tripId);
    }

    @Transactional
    public Food create(Long tripId, Food payload, User user) {
        Trip trip = tripAccessService.requireTrip(tripId, user);
        payload.setId(null);
        payload.setTrip(trip);
        return foodRepository.save(payload);
    }

    @Transactional
    public Food update(Long id, Food payload, User user) {
        Food food = findFood(id);
        tripAccessService.requireTrip(food.getTrip().getId(), user);

        food.setName(payload.getName());
        food.setLocation(payload.getLocation());
        food.setMealType(payload.getMealType());
        food.setEstimatedPrice(payload.getEstimatedPrice());
        food.setNotes(payload.getNotes());

        return foodRepository.save(food);
    }

    @Transactional
    public void delete(Long id, User user) {
        Food food = findFood(id);
        tripAccessService.requireTrip(food.getTrip().getId(), user);
        foodRepository.delete(food);
    }

    private Food findFood(Long id) {
        return foodRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Food entry not found with id " + id));
    }
}
