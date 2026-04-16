package at.ijeffect.pos.dto.response;

public record BookingCreateResponse(
        boolean success,
        AppointmentResponse appointment,
        String message
) {}
