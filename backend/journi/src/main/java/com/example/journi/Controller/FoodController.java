package com.example.journi.Controller;

import com.example.journi.Model.Food;
import com.example.journi.Model.User;
import com.example.journi.config.CurrentUser;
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
    public List<Food> getFood(@PathVariable Long tripId, @CurrentUser User user) {
        return foodService.getByTrip(tripId, user);
    }

    @PostMapping("/api/trips/{tripId}/food")
    @ResponseStatus(HttpStatus.CREATED)
    public Food createFood(
            @PathVariable Long tripId,
            @Valid @RequestBody Food food,
            @CurrentUser User user
    ) {
        return foodService.create(tripId, food, user);
    }

    @PutMapping("/api/food/{id}")
    public Food updateFood(
            @PathVariable Long id,
            @Valid @RequestBody Food food,
            @CurrentUser User user
    ) {
        return foodService.update(id, food, user);
    }

    @DeleteMapping("/api/food/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteFood(@PathVariable Long id, @CurrentUser User user) {
        foodService.delete(id, user);
    }
}
