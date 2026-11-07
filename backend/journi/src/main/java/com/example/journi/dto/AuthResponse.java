package com.example.journi.dto;

public record AuthResponse(
        String token,
        UserResponse user
) {
}
