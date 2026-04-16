package at.ijeffect.pos.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateBlockedTimeRequest(
        @NotBlank @Size(max = 50) String locationId,
        @Size(max = 50) String teamMemberId,
        @NotBlank @Pattern(regexp = "\\d{4}-\\d{2}-\\d{2}") String date,
        @Pattern(regexp = "\\d{2}:\\d{2}") String startTime,
        @Pattern(regexp = "\\d{2}:\\d{2}") String endTime,
        @Size(max = 500) String reason
) {}
