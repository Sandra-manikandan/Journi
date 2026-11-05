package com.example.journi.Repository;

import com.example.journi.Model.Transport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransportRepository extends JpaRepository<Transport, Long> {
    List<Transport> findByTripIdOrderByIdAsc(Long tripId);
}
