package at.ijeffect.pos.dto.response;

import at.ijeffect.pos.entity.Appointment;
import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;

@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public record AppointmentResponse(
        Long id,
        String locationId,
        String serviceId,
        String serviceName,
        Integer serviceDuration,
        Integer servicePrice,
        String teamMemberId,
        String teamMemberName,
        String customerName,
        String customerPhone,
        String customerEmail,
        String notes,
        LocalDate date,
        LocalTime startTime,
        LocalTime endTime,
        String status,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt,
        OffsetDateTime cancelledAt
) {
    public static AppointmentResponse fromEntity(Appointment a) {
        return new AppointmentResponse(
                a.getId(),
                a.getLocationId(),
                a.getServiceId(),
                a.getServiceName(),
                a.getServiceDuration(),
                a.getServicePrice(),
                a.getTeamMemberId(),
                a.getTeamMemberName(),
                a.getCustomerName().value(),
                a.getCustomerPhone().value(),
                a.getCustomerEmail() != null ? a.getCustomerEmail().address() : null,
                a.getNotes(),
                a.getDate(),
                a.getStartTime(),
                a.getEndTime(),
                a.getStatus().name().toLowerCase(),
                a.getCreatedAt(),
                a.getUpdatedAt(),
                a.getCancelledAt()
        );
    }
}
