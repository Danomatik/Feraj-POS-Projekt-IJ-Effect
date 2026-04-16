package at.ijeffect.pos.dto.request;

import jakarta.validation.constraints.NotNull;

public record CancelAppointmentRequest(
        @NotNull Long appointmentId
) {}
