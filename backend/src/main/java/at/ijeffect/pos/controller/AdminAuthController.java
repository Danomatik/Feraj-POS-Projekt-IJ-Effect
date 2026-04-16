package at.ijeffect.pos.controller;

import at.ijeffect.pos.dto.request.LoginRequest;
import at.ijeffect.pos.dto.response.AuthResponse;
import at.ijeffect.pos.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

// Endpoints rund um den Admin-Login: einloggen, ausloggen, Status pruefen.
@RestController
@RequestMapping("/api/admin")
public class AdminAuthController {

    private final AuthService authService;
    // In Produktion wird das Cookie nur ueber HTTPS verschickt (Secure-Flag).
    private final boolean secureCookie;

    public AdminAuthController(
            AuthService authService,
            @Value("${spring.profiles.active:dev}") String profile) {
        this.authService = authService;
        this.secureCookie = "prod".equals(profile);
    }

    // Login: prueft Mail+Passwort und legt bei Erfolg ein Token-Cookie im Browser ab.
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        Optional<String> token = authService.login(request.email(), request.password());
        // Falsche Daten -> 401, kein Hinweis welches Feld falsch war (Brute-Force-Schutz).
        if (token.isEmpty()) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Ungültige Anmeldedaten"));
        }

        // Token im httpOnly-Cookie verstecken, damit JavaScript nicht drankommt (XSS-Schutz).
        ResponseCookie cookie = ResponseCookie.from("admin-token", token.get())
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite("Lax")     // schuetzt vor CSRF auf POSTs von fremden Seiten
                .path("/")
                .maxAge(86400)       // 24 Stunden gueltig
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(Map.of("success", true));
    }

    // Logout: ueberschreibt das Cookie mit leerem Wert + maxAge 0, damit der Browser es loescht.
    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        ResponseCookie cookie = ResponseCookie.from("admin-token", "")
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite("Lax")
                .path("/")
                .maxAge(0)
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(Map.of("success", true));
    }

    // "Bin ich noch eingeloggt?" - das Frontend ruft das beim Laden jeder Admin-Seite auf.
    // Authentication wird vom JwtAuthenticationFilter gesetzt, falls das Cookie gueltig war.
    @GetMapping("/me")
    public ResponseEntity<AuthResponse> me(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(AuthResponse.unauthenticated());
        }
        String email = (String) authentication.getPrincipal();
        return ResponseEntity.ok(new AuthResponse(true, email));
    }
}
