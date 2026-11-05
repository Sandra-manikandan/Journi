package com.example.journi.Controller;

import com.example.journi.Model.Food;
import com.example.journi.service.FoodService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class FoodController {

    private final FoodService foodService;

    public FoodController(FoodService foodService) {
        this.foodService = foodService;
    }

    @GetMapping("/api/trips/{tripId}/food")
    public List<Food> getFood(@PathVariable Long tripId) {
        return foodService.getByTrip(tripId);
    }

    @PostMapping("/api/trips/{tripId}/food")
    @ResponseStatus(HttpStatus.CREATED)
    public Food createFood(@PathVariable Long tripId, @Valid @RequestBody Food food) {
        return foodService.create(tripId, food);
    }

    @PutMapping("/api/food/{id}")
    public Food updateFood(@PathVariable Long id, @Valid @RequestBody Food food) {
        return foodService.update(id, food);
    }

    @DeleteMapping("/api/food/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteFood(@PathVariable Long id) {
        foodService.delete(id);
    }
}
