package com.example.journi.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Everything the trip overview needs in a single response.
 */
public record TripSummary(
        Long id,
        String name,
        String destination,
        LocalDate startDate,
        LocalDate endDate,
        String description,
        BigDecimal budget,
        long durationDays,
        String partners,
        boolean successful,
        Integer satisfaction,
        int stayCount,
        BigDecimal totalStayCost,
        String primaryStay,
        int placeCount,
        int plannedPlaces,
        int visitedPlaces,
        int foodCount,
        int transportCount,
        int noteCount,
        int completedNotes,
        int journalCount,
        BigDecimal totalEstimatedExpenses,
        BigDecimal totalActualExpenses,
        BigDecimal remainingBudget,
        BigDecimal remainingEstimatedBudget
) {
}
