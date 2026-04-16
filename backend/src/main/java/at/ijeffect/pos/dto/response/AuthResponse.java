package at.ijeffect.pos.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record AuthResponse(
        boolean authenticated,
        String email
) {
    public static AuthResponse unauthenticated() {
        return new AuthResponse(false, null);
    }
}
