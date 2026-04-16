package at.ijeffect.pos.service;

import at.ijeffect.pos.security.JwtUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AuthService {

    private final String adminEmail;
    private final String adminPasswordHash;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            @Value("${app.admin.email}") String adminEmail,
            @Value("${app.admin.password}") String adminPasswordHash,
            JwtUtil jwtUtil,
            PasswordEncoder passwordEncoder) {
        this.adminEmail = adminEmail;
        this.adminPasswordHash = adminPasswordHash;
        this.jwtUtil = jwtUtil;
        this.passwordEncoder = passwordEncoder;
    }

    public Optional<String> login(String email, String password) {
        // Mail muss exakt stimmen, Passwort wird gegen den BCrypt-Hash geprueft.
        if (adminEmail.equals(email) && passwordEncoder.matches(password, adminPasswordHash)) {
            return Optional.of(jwtUtil.generateToken(email));
        }
        return Optional.empty();
    }
}
