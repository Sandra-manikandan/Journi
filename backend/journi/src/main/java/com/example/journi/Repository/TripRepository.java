package com.example.journi.Repository;

import com.example.journi.Model.Trip;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TripRepository extends JpaRepository<Trip, Long> {

    List<Trip> findByUserIdOrderByStartDateAsc(Long userId);

    Optional<Trip> findByIdAndUserId(Long id, Long userId);
}
