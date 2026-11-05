package com.example.journi.Repository;

import com.example.journi.Model.Food;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FoodRepository extends JpaRepository<Food, Long> {
    List<Food> findByTripIdOrderByIdAsc(Long tripId);
}
