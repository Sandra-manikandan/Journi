package com.example.journi.service;

import com.example.journi.Model.Food;
import com.example.journi.Model.Trip;
import com.example.journi.Repository.FoodRepository;
import com.example.journi.Repository.TripRepository;
import com.example.journi.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FoodService {

    private final FoodRepository foodRepository;
    private final TripRepository tripRepository;

    public FoodService(FoodRepository foodRepository, TripRepository tripRepository) {
        this.foodRepository = foodRepository;
        this.tripRepository = tripRepository;
    }

    @Transactional(readOnly = true)
    public List<Food> getByTrip(Long tripId) {
        requireTrip(tripId);
        return foodRepository.findByTripIdOrderByIdAsc(tripId);
    }

    @Transactional
    public Food create(Long tripId, Food payload) {
        Trip trip = requireTrip(tripId);
        payload.setId(null);
        payload.setTrip(trip);
        return foodRepository.save(payload);
    }

    @Transactional
    public Food update(Long id, Food payload) {
        Food food = findFood(id);

        food.setName(payload.getName());
        food.setLocation(payload.getLocation());
        food.setMealType(payload.getMealType());
        food.setEstimatedPrice(payload.getEstimatedPrice());
        food.setNotes(payload.getNotes());

        return foodRepository.save(food);
    }

    @Transactional
    public void delete(Long id) {
        Food food = findFood(id);
        foodRepository.delete(food);
    }

    private Food findFood(Long id) {
        return foodRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Food entry not found with id " + id));
    }

    private Trip requireTrip(Long tripId) {
        return tripRepository.findById(tripId)
                .orElseThrow(() -> new ResourceNotFoundException("Trip not found with id " + tripId));
    }
}
