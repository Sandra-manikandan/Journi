package com.example.journi.Repository;

import com.example.journi.Model.Place;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PlaceRepository extends JpaRepository<Place, Long> {
    List<Place> findByTripIdOrderByIdAsc(Long tripId);
}
