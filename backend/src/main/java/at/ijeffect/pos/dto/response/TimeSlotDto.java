package at.ijeffect.pos.dto.response;

public record TimeSlotDto(
        String startTime,
        String endTime,
        boolean available
) {}
