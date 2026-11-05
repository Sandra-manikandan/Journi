package com.example.journi.Repository;

import com.example.journi.Model.Stay;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StayRepository extends JpaRepository<Stay, Long> {
    List<Stay> findByTripIdOrderByIdAsc(Long tripId);
}
