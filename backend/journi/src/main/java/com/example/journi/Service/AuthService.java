package com.example.journi.service;

import com.example.journi.Model.AuthToken;
import com.example.journi.Model.User;
import com.example.journi.Repository.AuthTokenRepository;
import com.example.journi.Repository.UserRepository;
import com.example.journi.dto.AuthRequest;
import com.example.journi.dto.AuthResponse;
import com.example.journi.dto.UserResponse;
import com.example.journi.exception.BadRequestException;
import com.example.journi.exception.UnauthorizedException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AuthService {

    private static final int TOKEN_DAYS = 30;

    private final UserRepository userRepository;
    private final AuthTokenRepository tokenRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthService(UserRepository userRepository, AuthTokenRepository tokenRepository) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
    }

    @Transactional
    public AuthResponse signup(AuthRequest request) {
        String username = request.username().trim();

        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new BadRequestException("That username is already taken. Try another one.");
        }

        User user = userRepository.save(
                new User(username, passwordEncoder.encode(request.password()))
        );

        return new AuthResponse(issueToken(user), toResponse(user));
    }

    @Transactional
    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByUsernameIgnoreCase(request.username().trim())
                .orElseThrow(() -> new UnauthorizedException("Incorrect username or password."));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Incorrect username or password.");
        }

        return new AuthResponse(issueToken(user), toResponse(user));
    }

    @Transactional
    public void logout(String authorizationHeader) {
        String token = extractToken(authorizationHeader);

        if (token != null) {
            tokenRepository.deleteById(token);
        }
    }

    @Transactional(readOnly = true)
    public User requireUser(String authorizationHeader) {
        String token = extractToken(authorizationHeader);

        if (token == null) {
            throw new UnauthorizedException("Please log in to continue.");
        }

        return tokenRepository.findByTokenAndExpiresAtAfter(token, LocalDateTime.now())
                .map(AuthToken::getUser)
                .orElseThrow(() -> new UnauthorizedException("Your session has expired. Please log in again."));
    }

    public UserResponse toResponse(User user) {
        return new UserResponse(user.getId(), user.getUsername(), user.getCreatedAt());
    }

    private String issueToken(User user) {
        tokenRepository.deleteByExpiresAtBefore(LocalDateTime.now());

        String value = UUID.randomUUID().toString();
        AuthToken token = new AuthToken(
                value,
                user,
                LocalDateTime.now().plusDays(TOKEN_DAYS)
        );

        tokenRepository.save(token);
        return value;
    }

    private String extractToken(String authorizationHeader) {
        if (authorizationHeader == null
                || !authorizationHeader.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return null;
        }

        String token = authorizationHeader.substring(7).trim();
        return token.isEmpty() ? null : token;
    }
}
