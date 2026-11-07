package com.example.journi.Repository;

import com.example.journi.Model.AuthToken;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.Optional;

public interface AuthTokenRepository extends JpaRepository<AuthToken, String> {

    @EntityGraph(attributePaths = "user")
    Optional<AuthToken> findByTokenAndExpiresAtAfter(String token, LocalDateTime now);

    void deleteByExpiresAtBefore(LocalDateTime cutoff);
}
