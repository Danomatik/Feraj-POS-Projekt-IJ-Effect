package at.ijeffect.pos.dto.response;

import at.ijeffect.pos.entity.BlockedTime;
import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;

@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public record BlockedTimeResponse(
        Long id,
        String teamMemberId,
        String locationId,
        LocalDate date,
        LocalTime startTime,
        LocalTime endTime,
        String reason,
        OffsetDateTime createdAt
) {
    public static BlockedTimeResponse fromEntity(BlockedTime bt) {
        return new BlockedTimeResponse(
                bt.getId(), bt.getTeamMemberId(), bt.getLocationId(),
                bt.getDate(), bt.getStartTime(), bt.getEndTime(),
                bt.getReason(), bt.getCreatedAt()
        );
    }
}
