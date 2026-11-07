package com.example.journi.Repository;

import com.example.journi.Model.JournalEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JournalEntryRepository extends JpaRepository<JournalEntry, Long> {

    List<JournalEntry> findByTripIdOrderByEntryDateDescIdDesc(Long tripId);

    long countByTripId(Long tripId);
}
