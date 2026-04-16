package at.ijeffect.pos.service;

import at.ijeffect.pos.security.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    private static final String ADMIN_EMAIL = "admin@ijeffect.at";
    private static final String ADMIN_PASSWORD = "supersecret";

    @Mock
    private JwtUtil jwtUtil;

    private AuthService authService;

    @BeforeEach
    void setUp() {
        // Echter Encoder, damit die matches()-Logik mit dem bcrypt-Hash wirklich geprueft wird.
        PasswordEncoder encoder = new BCryptPasswordEncoder();
        String hash = encoder.encode(ADMIN_PASSWORD);
        authService = new AuthService(ADMIN_EMAIL, hash, jwtUtil, encoder);
    }

    @Test
    void login_withCorrectCredentials_returnsGeneratedToken() {
        given(jwtUtil.generateToken(ADMIN_EMAIL)).willReturn("jwt-token");

        Optional<String> result = authService.login(ADMIN_EMAIL, ADMIN_PASSWORD);

        assertThat(result).contains("jwt-token");
        verify(jwtUtil).generateToken(ADMIN_EMAIL);
    }

    @Test
    void login_withWrongPassword_returnsEmpty() {
        Optional<String> result = authService.login(ADMIN_EMAIL, "falsch");

        assertThat(result).isEmpty();
        verifyNoInteractions(jwtUtil);
    }

    @Test
    void login_withWrongEmail_returnsEmpty() {
        Optional<String> result = authService.login("fremd@example.com", ADMIN_PASSWORD);

        assertThat(result).isEmpty();
        verifyNoInteractions(jwtUtil);
    }
}
