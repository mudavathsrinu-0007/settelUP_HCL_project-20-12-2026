package com.settleup.controller;

import java.time.Duration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.settleup.dto.request.LoginRequest;
import com.settleup.dto.request.RegisterRequest;
import com.settleup.dto.response.AuthResponse;
import com.settleup.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final String COOKIE_NAME = "access_token";

    private final AuthService authService;
    private final CookieCsrfTokenRepository csrfTokenRepository;
    private final long jwtExpiration;
    private final boolean cookieSecure;

    public AuthController(
            AuthService authService,
            CookieCsrfTokenRepository csrfTokenRepository,
            @Value("${jwt.expiration}") long jwtExpiration,
            @Value("${app.cookie.secure}") boolean cookieSecure) {

        this.authService = authService;
        this.csrfTokenRepository = csrfTokenRepository;
        this.jwtExpiration = jwtExpiration;
        this.cookieSecure = cookieSecure;
    }

    // 1. Obtain CSRF cookie
    @GetMapping("/csrf")
    public ResponseEntity<Void> csrf(CsrfToken csrfToken) {

        csrfToken.getToken();

        return ResponseEntity.noContent().build();
    }

    // 2. User registration
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        AuthResponse authResponse =
                authService.register(request);

                

        addAuthCookie(
                httpResponse,
                authResponse.getToken()
        );

        csrfTokenRepository.saveToken(
                null, httpRequest, httpResponse
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(authResponse);
    }

    // 3. User login
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        AuthResponse authResponse =
                authService.login(request);

        addAuthCookie(
                httpResponse,
                authResponse.getToken()
        );

        csrfTokenRepository.saveToken(
                null, httpRequest, httpResponse
        );

        return ResponseEntity.ok(authResponse);
    }

    // 4. User logout
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            HttpServletRequest request,
            HttpServletResponse response) {

        ResponseCookie cookie = createCookie(
                "",
                Duration.ZERO
        );

        response.addHeader(
                HttpHeaders.SET_COOKIE,
                cookie.toString()
        );

        csrfTokenRepository.saveToken(
                null, request, response
        );

        return ResponseEntity.noContent().build();
    }

    // 5. Add JWT cookie to response
    private void addAuthCookie(
            HttpServletResponse response,
            String token) {

        ResponseCookie cookie = createCookie(
                token,
                Duration.ofMillis(jwtExpiration)
        );

        response.addHeader(
                HttpHeaders.SET_COOKIE,
                cookie.toString()
        );
    }

    // 6. Reusable cookie creation
    private ResponseCookie createCookie(
            String value,
            Duration maxAge) {

        return ResponseCookie
                .from(COOKIE_NAME, value)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Lax")
                .path("/")
                .maxAge(maxAge)
                .build();
    }
}
