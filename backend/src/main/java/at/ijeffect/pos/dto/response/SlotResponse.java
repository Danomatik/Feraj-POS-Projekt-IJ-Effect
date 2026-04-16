package at.ijeffect.pos.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record SlotResponse(
        List<TimeSlotDto> slots,
        String message
) {
    public SlotResponse(List<TimeSlotDto> slots) {
        this(slots, null);
    }
}
