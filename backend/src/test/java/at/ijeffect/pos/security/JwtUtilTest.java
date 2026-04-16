package at.ijeffect.pos.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class JwtUtilTest {

    private static final String SECRET = "test-secret-must-be-at-least-32-bytes-long!";
    private static final String OTHER_SECRET = "other-secret-must-be-at-least-32-bytes-long!";

    private JwtUtil jwtUtil;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil(SECRET, 24);
    }

    @Test
    void generateToken_andExtractEmail_roundTripsTheEmail() {
        String token = jwtUtil.generateToken("admin@ijeffect.at");

        assertThat(jwtUtil.extractEmail(token)).isEqualTo("admin@ijeffect.at");
    }

    @Test
    void isTokenValid_returnsTrueForFreshlyGeneratedToken() {
        String token = jwtUtil.generateToken("admin@ijeffect.at");

        assertThat(jwtUtil.isTokenValid(token)).isTrue();
    }

    @Test
    void isTokenValid_returnsFalseForGarbageToken() {
        assertThat(jwtUtil.isTokenValid("bogus.token.value")).isFalse();
    }

    @Test
    void isTokenValid_returnsFalseForTokenSignedWithDifferentSecret() {
        JwtUtil other = new JwtUtil(OTHER_SECRET, 24);
        String foreignToken = other.generateToken("admin@ijeffect.at");

        assertThat(jwtUtil.isTokenValid(foreignToken)).isFalse();
    }
}
