package com.example.journi.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record TripSuccessRequest(
        boolean successful,

        @Min(value = 1, message = "Satisfaction must be between 1 and 5")
        @Max(value = 5, message = "Satisfaction must be between 1 and 5")
        Integer satisfaction
) {
}
