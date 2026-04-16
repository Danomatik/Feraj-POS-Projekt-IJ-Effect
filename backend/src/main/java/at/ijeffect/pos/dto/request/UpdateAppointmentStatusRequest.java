package at.ijeffect.pos.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record UpdateAppointmentStatusRequest(
        @NotBlank
        @Pattern(regexp = "confirmed|completed|cancelled|no_show")
        String status
) {}
